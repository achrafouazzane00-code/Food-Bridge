package ma.emsi.PIGCA.association.controller;

import lombok.RequiredArgsConstructor;
import ma.emsi.PIGCA.aide_alimentaire.dto.AideAlimentaireResponse;
import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;
import ma.emsi.PIGCA.aide_alimentaire.repository.AideAlimentaireRepository;
import ma.emsi.PIGCA.association.dto.AssociationDashboardResponse;
import ma.emsi.PIGCA.association.dto.AssociationMeResponse;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.beneficiaire.dto.BeneficiaireResponse;
import ma.emsi.PIGCA.beneficiaire.service.BeneficiaireService;
import ma.emsi.PIGCA.collecte.dto.CollecteResponse;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.collecte.repository.CollecteRepository;
import ma.emsi.PIGCA.common.enums.StatutCollecte;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.StatutOffreLivraison;
import ma.emsi.PIGCA.common.enums.StatutValidationAssociation;
import ma.emsi.PIGCA.don.dto.DonResponse;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.offreLivraison.dto.OffreLivraisonResponse;
import ma.emsi.PIGCA.offreLivraison.entity.OffreLivraisonEntity;
import ma.emsi.PIGCA.offreLivraison.repository.OffreLivraisonRepository;
import ma.emsi.PIGCA.ligne_aide.dto.LigneAideResponse;
import ma.emsi.PIGCA.stockAlimentaire.dto.StockAlimentaireResponse;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;
import ma.emsi.PIGCA.stockAlimentaire.repository.StockAlimentaireRepository;
import ma.emsi.PIGCA.produit.dto.ProduitResponse;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/association")
@RequiredArgsConstructor
public class AssociationController {

    private final UtilisateurRepository utilisateurRepository;
    private final DonRepository donRepository;
    private final CollecteRepository collecteRepository;
    private final OffreLivraisonRepository offreLivraisonRepository;
    private final StockAlimentaireRepository stockAlimentaireRepository;
    private final BeneficiaireService beneficiaireService;
    private final AideAlimentaireRepository aideAlimentaireRepository;

    @GetMapping("/me")
    @PreAuthorize("hasRole('ASSOCIATION')")
    public ResponseEntity<?> getMe(Authentication authentication) {
        AssociationEntity association = getAuthenticatedAssociation(authentication);
        return ResponseEntity.ok(toMeResponse(association));
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ASSOCIATION')")
    public ResponseEntity<AssociationDashboardResponse> getDashboard(Authentication authentication) {
        AssociationEntity association = getAuthenticatedAssociation(authentication);

        List<DonResponse> donsValides = donRepository.findByStatutOrderByDatePeremptionAsc(StatutDon.Validé).stream()
                .map(this::toDonResponse)
                .toList();

        List<DonResponse> donsAdoptes = association.getDonsAdoptes() == null ? List.of() : association.getDonsAdoptes().stream()
                .map(this::toDonResponse)
                .sorted(Comparator.comparing(DonResponse::getDatePeremption, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();

        List<CollecteResponse> collectes = collecteRepository.findByAssociationOrderByDateDebutDesc(association).stream()
                .map(this::toCollecteResponse)
                .toList();

        List<AideAlimentaireResponse> aidesAlimentaires = aideAlimentaireRepository.findByAssociationOrderByDateCreationDesc(association).stream()
                .map(this::toAideResponse)
                .toList();

        List<BeneficiaireResponse> beneficiaires;
        try {
            beneficiaires = beneficiaireService.listerBeneficiairesAssociation(association.getIdUtilisateur());
        } catch (Exception e) {
            beneficiaires = List.of();
        }

        List<OffreLivraisonResponse> offresLivraison = new ArrayList<>(offreLivraisonRepository.findByCollecte_AssociationOrderByDateOffreLivraisonDesc(association).stream()
                .map(this::toOffreResponse)
                .toList());
        offresLivraison.addAll(offreLivraisonRepository.findByAideAlimentaire_AssociationOrderByDateOffreLivraisonDesc(association).stream()
                .map(this::toOffreResponse)
                .toList());

        StockAlimentaireEntity stock = stockAlimentaireRepository.findByAssociation(association);
        StockAlimentaireResponse stockResponse = stock == null ? null : StockAlimentaireResponse.builder()
                .idStockAlimentaire(stock.getIdStockAlimentaire())
                .dateCreation(stock.getDateCreation())
                .dateDerniereMiseAJour(stock.getDateDerniereMiseAJour())
                .idAssociation(association.getIdUtilisateur())
                .produitsStock(stock.getProduitsStock() == null ? List.<ProduitResponse>of() : stock.getProduitsStock().stream().map(p ->
                        ProduitResponse.builder()
                                .idProduit(p.getIdProduit())
                                .nomProduit(p.getNomProduit())
                                .uniteProduit(p.getUniteProduit())
                                .dateCreationProduit(p.getDateCreationProduit())
                                .quantiteProduit(p.getQuantiteProduit())
                                .idStockAlimentaire(stock.getIdStockAlimentaire())
                                .build()
                ).toList())
                .build();

        AssociationDashboardResponse response = AssociationDashboardResponse.builder()
                .association(toMeResponse(association))
                .donsValides(donsValides)
                .donsAdoptes(donsAdoptes)
                .collectes(collectes)
                .aidesAlimentaires(aidesAlimentaires)
                .beneficiaires(beneficiaires)
                .offresLivraison(offresLivraison)
                .stockAlimentaire(stockResponse)
                .totalDonsValides((long) donsValides.size())
                .totalDonsAdoptes((long) donsAdoptes.size())
                .totalCollectes((long) collectes.size())
                .totalCollectesEnCours(collectes.stream().filter(c -> c.getStatutCollecte() == StatutCollecte.En_cours_de_livraison || c.getStatutCollecte() == StatutCollecte.En_cours_de_recherche_livreur || c.getStatutCollecte() == StatutCollecte.Planifiée).count())
                .totalCollectesTerminees(collectes.stream().filter(c -> c.getStatutCollecte() == StatutCollecte.Complétée).count())
                .totalOffresEnAttente(offresLivraison.stream().filter(o -> o.getStatutOffreLivraison() == StatutOffreLivraison.EN_ATTENTE).count())
                .totalOffresAcceptees(offresLivraison.stream().filter(o -> o.getStatutOffreLivraison() == StatutOffreLivraison.ACCEPTEE).count())
                .totalStockProduits(stockResponse == null || stockResponse.getProduitsStock() == null ? 0L : (long) stockResponse.getProduitsStock().size())
                .build();

        return ResponseEntity.ok(response);
    }

    private AssociationEntity getAuthenticatedAssociation(Authentication authentication) {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(authentication.getName());
        if (!(utilisateur instanceof AssociationEntity association)) {
            throw new IllegalStateException("Accès réservé aux associations");
        }
        return association;
    }

    private AssociationMeResponse toMeResponse(AssociationEntity association) {
        List<CollecteEntity> collectes = collecteRepository.findByAssociationOrderByDateDebutDesc(association);
        List<OffreLivraisonEntity> offres = offreLivraisonRepository.findByCollecte_AssociationOrderByDateOffreLivraisonDesc(association);
        List<DonEntity> donsValides = donRepository.findByStatutOrderByDatePeremptionAsc(StatutDon.Validé);

        return AssociationMeResponse.builder()
                .idUtilisateur(association.getIdUtilisateur())
                .nom(association.getNom())
                .prenom(association.getPrenom())
                .email(association.getEmail())
                .telephone(association.getTelephone())
                .adresse(association.getAdresse())
                .ville(association.getVille())
                .role(association.getRole().name())
                .statut(association.getStatut().name())
                .dateInscription(association.getDateInscription())
                .nomAssociation(association.getNomAssociation())
                .siret(association.getSiret())
                .reponsableSanitaire(association.getReponsableSanitaire())
                .dateValidation(association.getDateValidation())
                .certificatSanitaire(association.getCertificatSanitaire())
                .listeBeneficieres(association.getListeBeneficieres())
                .capaciteDeStockage(association.getCapaciteDeStockage())
                .statutValidation(association.getStatutValidation())
                .totalDonsAdoptes(association.getDonsAdoptes() == null ? 0L : (long) association.getDonsAdoptes().size())
                .totalCollectes((long) collectes.size())
                .totalCollectesEnCours(collectes.stream()
                        .filter(c -> c.getStatutCollecte() == StatutCollecte.En_cours_de_livraison || c.getStatutCollecte() == StatutCollecte.En_cours_de_recherche_livreur || c.getStatutCollecte() == StatutCollecte.Planifiée)
                        .count())
                .totalCollectesTerminees(collectes.stream()
                        .filter(c -> c.getStatutCollecte() == StatutCollecte.Complétée)
                        .count())
                .totalDonsUrgents(donsValides.size() > 7 ? 7L : (long) donsValides.size())
                .totalOffresEnAttente(offres.stream()
                        .filter(o -> o.getStatutOffreLivraison() == StatutOffreLivraison.EN_ATTENTE)
                        .count())
                .totalOffresAcceptees(offres.stream()
                        .filter(o -> o.getStatutOffreLivraison() == StatutOffreLivraison.ACCEPTEE)
                        .count())
                .build();
    }

    private DonResponse toDonResponse(DonEntity don) {
        return DonResponse.builder()
                .idDon(don.getIdDon())
                .nomDonateur(don.getDonateur() == null ? null : don.getDonateur().getNom())
                .typeAliment(don.getTypeAliment())
                .quantite(don.getQuantite())
                .unite(don.getUnite())
                .datePublication(don.getDatePublication())
                .datePeremption(don.getDatePeremption())
                .localisation(don.getLocalisation())
                .statut(don.getStatut())
                .description(don.getDescription())
                .etatAliment(don.getEtatAliment())
                .urlPhoto1(don.getUrlPhoto1())
                .urlPhoto2(don.getUrlPhoto2())
                .urlPhoto3(don.getUrlPhoto3())
                .notes(don.getNotes())
                .motifRefus(don.getMotifRefus())
                .build();
    }

    private CollecteResponse toCollecteResponse(CollecteEntity collecte) {
        return CollecteResponse.builder()
                .idCollecte(collecte.getIdCollecte())
                .idAssociation(collecte.getAssociation().getIdUtilisateur())
                .nomAssociation(collecte.getAssociation().getNomAssociation())
                .idDon(collecte.getDon().getIdDon())
                .statutDon(collecte.getDon().getStatut())
                .typeAliment(collecte.getDon().getTypeAliment())
                .datePeremption(collecte.getDon().getDatePeremption())
                .localisation(collecte.getDon().getLocalisation())
                .description(collecte.getDon().getDescription())
                .dateDebut(collecte.getDateDebut())
                .dateFin(collecte.getDateFin())
                .statutCollecte(collecte.getStatutCollecte())
                .quantitePrevue(collecte.getQuantitePrevue())
                .quantiteReelle(collecte.getQuantiteReelle())
                .tauxReussite(collecte.getTauxReussite())
                .pointsCollecte(collecte.getPointsCollecte())
                .notes(collecte.getNotes())
                .build();
    }

    private OffreLivraisonResponse toOffreResponse(OffreLivraisonEntity offre) {
        CollecteEntity collecte = offre.getCollecte();
        AideAlimentaireEntity aide = offre.getAideAlimentaire();
        return OffreLivraisonResponse.builder()
                .idOffreLivraison(offre.getIdOffreLivraison())
                .prixLivraison(offre.getPrixLivraison())
                .dureeEstimee(offre.getDureeEstimee())
                .disponibilite(offre.getDisponibilite())
                .commentaire(offre.getCommentaire())
                .dateOffreLivraison(offre.getDateOffreLivraison())
                .message(offre.getMessage())
                .statutOffreLivraison(offre.getStatutOffreLivraison())
                .collecte(collecte != null ? collecte.getIdCollecte() : null)
                .aide(aide != null ? aide.getIdAide() : null)
                .livreur(offre.getLivreur().getIdUtilisateur())
                .nomLivreur(offre.getLivreur().getPrenom() + " " + offre.getLivreur().getNom())
                .emailLivreur(offre.getLivreur().getEmail())
                .statutCollecte(collecte != null ? collecte.getStatutCollecte().name() : null)
                .statutAide(aide != null ? aide.getStatut().name() : null)
                .typeAliment(collecte != null ? collecte.getDon().getTypeAliment().name() : "AIDE_ALIMENTAIRE")
                .quantitePrevue(collecte != null ? collecte.getQuantitePrevue() : totalQuantiteAide(aide))
                .unite(collecte != null ? collecte.getDon().getUnite().name() : "")
                .localisation(collecte != null ? collecte.getDon().getLocalisation() : aide != null ? aide.getBeneficiaire().getAdresse() : null)
                .build();
    }

    private AideAlimentaireResponse toAideResponse(AideAlimentaireEntity aide) {
        return AideAlimentaireResponse.builder()
                .idAide(aide.getIdAide())
                .dateCreation(aide.getDateCreation())
                .statut(aide.getStatut())
                .idAssociation(aide.getAssociation().getIdUtilisateur())
                .idBeneficiaire(aide.getBeneficiaire().getIdUtilisateur())
                .idLivreur(aide.getLivreur() != null ? aide.getLivreur().getIdUtilisateur() : null)
                .nomAssociation(aide.getAssociation().getNomAssociation())
                .nomBeneficiaire(aide.getBeneficiaire().getPrenom() + " " + aide.getBeneficiaire().getNom())
                .adresseBeneficiaire(aide.getBeneficiaire().getAdresse())
                .nomLivreur(aide.getLivreur() != null ? aide.getLivreur().getPrenom() + " " + aide.getLivreur().getNom() : null)
                .lignes(aide.getLignes() == null ? List.of() : aide.getLignes().stream().map(l ->
                        LigneAideResponse.builder()
                                .idLigneAide(l.getIdLigneAide())
                                .nomProduit(l.getNomProduit())
                                .quantite(l.getQuantite())
                                .unite(l.getUnite())
                                .build()
                ).toList())
                .build();
    }

    private Double totalQuantiteAide(AideAlimentaireEntity aide) {
        if (aide == null || aide.getLignes() == null) {
            return null;
        }
        return aide.getLignes().stream()
                .map(l -> l.getQuantite() == null ? 0.0 : l.getQuantite())
                .reduce(0.0, Double::sum);
    }
}
