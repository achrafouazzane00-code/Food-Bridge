package ma.emsi.PIGCA.aide_alimentaire.service;

import ma.emsi.PIGCA.aide_alimentaire.dto.AideAlimentaireRequest;
import ma.emsi.PIGCA.aide_alimentaire.dto.AideAlimentaireResponse;
import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;
import ma.emsi.PIGCA.aide_alimentaire.repository.AideAlimentaireRepository;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import ma.emsi.PIGCA.beneficiaire.repository.BeneficiaireRepository;
import ma.emsi.PIGCA.common.enums.StatutAideAlimentaire;
import ma.emsi.PIGCA.common.enums.StatutLivreur;
import ma.emsi.PIGCA.ligne_aide.dto.LigneAideRequest;
import ma.emsi.PIGCA.ligne_aide.dto.LigneAideResponse;
import ma.emsi.PIGCA.ligne_aide.entity.LigneAideEntity;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.livreur.repository.LivreurRepository;
import ma.emsi.PIGCA.produit.entity.ProduitEntity;
import ma.emsi.PIGCA.produit.repository.ProduitRepository;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;
import ma.emsi.PIGCA.stockAlimentaire.repository.StockAlimentaireRepository;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AideAlimentaireService {

    private final AideAlimentaireRepository aideAlimentaireRepository;
    private final AssociationRepository associationRepository;
    private final BeneficiaireRepository beneficiaireRepository;
    private final StockAlimentaireRepository stockAlimentaireRepository;
    private final ProduitRepository produitRepository;
    private final LivreurRepository livreurRepository;
    private final UtilisateurRepository utilisateurRepository;

    public AideAlimentaireService(AideAlimentaireRepository aideAlimentaireRepository,
                                  AssociationRepository associationRepository,
                                  BeneficiaireRepository beneficiaireRepository,
                                  StockAlimentaireRepository stockAlimentaireRepository,
                                  ProduitRepository produitRepository,
                                  LivreurRepository livreurRepository,
                                  UtilisateurRepository utilisateurRepository) {
        this.aideAlimentaireRepository = aideAlimentaireRepository;
        this.associationRepository = associationRepository;
        this.beneficiaireRepository = beneficiaireRepository;
        this.stockAlimentaireRepository = stockAlimentaireRepository;
        this.produitRepository = produitRepository;
        this.livreurRepository = livreurRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Transactional
    public AideAlimentaireResponse creerAideAlimentaire(AideAlimentaireRequest request) throws Exception {

        AssociationEntity association = associationRepository.findById(request.getIdAssociation())
                .orElseThrow(() -> new Exception("Association introuvable !"));

        BeneficiaireEntity beneficiaire = beneficiaireRepository.findById(request.getIdBeneficiaire())
                .orElseThrow(() -> new Exception("Beneficiaire introuvable !"));

        String beneficiaires = association.getListeBeneficieres();
        String idBeneficiaire = String.valueOf(beneficiaire.getIdUtilisateur());
        if (beneficiaires == null || java.util.Arrays.stream(beneficiaires.split(","))
                .map(String::trim)
                .noneMatch(idBeneficiaire::equals)) {
            throw new Exception("Ce beneficiaire n'est pas rattache a votre association !");
        }

        StockAlimentaireEntity stock = stockAlimentaireRepository.findByAssociation(association);
        if (stock == null) {
            throw new Exception("L'association ne possede pas de stock alimentaire !");
        }

        if (request.getLignes() == null || request.getLignes().isEmpty()) {
            throw new Exception("Une aide alimentaire doit contenir au moins une ligne !");
        }

        for (LigneAideRequest ligne : request.getLignes()) {
            verifierLigneEtStock(ligne, stock);
        }

        AideAlimentaireEntity aide = new AideAlimentaireEntity();
        aide.setDateCreation(LocalDateTime.now());
        aide.setStatut(StatutAideAlimentaire.PREPAREE);
        aide.setAssociation(association);
        aide.setBeneficiaire(beneficiaire);

        List<LigneAideEntity> lignes = new ArrayList<>();
        for (LigneAideRequest ligneReq : request.getLignes()) {
            LigneAideEntity ligne = new LigneAideEntity();
            ligne.setNomProduit(ligneReq.getNomProduit());
            ligne.setQuantite(ligneReq.getQuantite());
            ligne.setUnite(ligneReq.getUnite());
            ligne.setAideAlimentaire(aide);
            lignes.add(ligne);
        }
        aide.setLignes(lignes);
        AideAlimentaireEntity savedAide = aideAlimentaireRepository.save(aide);

        for (LigneAideRequest ligneReq : request.getLignes()) {
            ProduitEntity produit = produitRepository
                    .findByNomProduitAndStockAlimentaire(ligneReq.getNomProduit(), stock);
            produit.setQuantiteProduit(produit.getQuantiteProduit() - ligneReq.getQuantite());
            produitRepository.save(produit);
        }

        stock.setDateDerniereMiseAJour(LocalDateTime.now());
        stockAlimentaireRepository.save(stock);

        return convertToResponse(savedAide);
    }

    @Transactional
    public AideAlimentaireResponse distribuerAide(Long idAide) throws Exception {
        AideAlimentaireEntity aide = aideAlimentaireRepository.findById(idAide)
                .orElseThrow(() -> new Exception("Aide alimentaire introuvable !"));

        if (!aide.getStatut().equals(StatutAideAlimentaire.PREPAREE)) {
            throw new Exception("Seule une aide PREPAREE peut passer en livraison !");
        }

        LivreurEntity livreur = livreurRepository.findFirstByStatutLivreur(StatutLivreur.Disponible)
                .orElseThrow(() -> new Exception("Aucun livreur disponible pour cette aide alimentaire !"));

        aide.setLivreur(livreur);
        aide.setStatut(StatutAideAlimentaire.EN_LIVRAISON);
        livreur.setStatutLivreur(StatutLivreur.En_mission_de_livraison);

        livreurRepository.save(livreur);
        AideAlimentaireEntity savedAide = aideAlimentaireRepository.save(aide);
        return convertToResponse(savedAide);
    }

    @Transactional
    public AideAlimentaireResponse confirmerLivraisonAide(Long idAide) throws Exception {
        AideAlimentaireEntity aide = aideAlimentaireRepository.findById(idAide)
                .orElseThrow(() -> new Exception("Aide alimentaire introuvable !"));

        if (!aide.getStatut().equals(StatutAideAlimentaire.EN_LIVRAISON)) {
            throw new Exception("Seule une aide EN_LIVRAISON peut etre confirmee comme LIVREE !");
        }

        LivreurEntity livreur = aide.getLivreur();
        if (livreur == null) {
            throw new Exception("Aucun livreur n'est affecte a cette aide alimentaire !");
        }

        aide.setStatut(StatutAideAlimentaire.LIVREE);
        livreur.setStatutLivreur(StatutLivreur.Disponible);

        livreurRepository.save(livreur);
        AideAlimentaireEntity savedAide = aideAlimentaireRepository.save(aide);
        return convertToResponse(savedAide);
    }

    @Transactional
    public AideAlimentaireResponse demarrerLivraisonAide(Long idAide, String emailLivreur) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailLivreur);
        if (!(utilisateur instanceof LivreurEntity livreur)) {
            throw new Exception("Livreur connecte introuvable !");
        }

        AideAlimentaireEntity aide = aideAlimentaireRepository.findById(idAide)
                .orElseThrow(() -> new Exception("Aide alimentaire introuvable !"));

        if (aide.getLivreur() == null || !aide.getLivreur().getIdUtilisateur().equals(livreur.getIdUtilisateur())) {
            throw new Exception("Le livreur n'est pas associe a cette aide alimentaire !");
        }

        if (!aide.getStatut().equals(StatutAideAlimentaire.PREPAREE)) {
            throw new Exception("Seule une aide PREPAREE peut etre lancee en livraison !");
        }

        if (!livreur.getStatutLivreur().equals(StatutLivreur.Disponible)) {
            throw new Exception("Le livreur a deja une livraison en cours !");
        }

        aide.setStatut(StatutAideAlimentaire.EN_LIVRAISON);
        livreur.setStatutLivreur(StatutLivreur.En_mission_de_livraison);

        livreurRepository.save(livreur);
        return convertToResponse(aideAlimentaireRepository.save(aide));
    }

    @Transactional
    public AideAlimentaireResponse confirmerLivraisonAideParLivreur(Long idAide, String emailLivreur) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailLivreur);
        if (!(utilisateur instanceof LivreurEntity livreur)) {
            throw new Exception("Livreur connecte introuvable !");
        }

        AideAlimentaireEntity aide = aideAlimentaireRepository.findById(idAide)
                .orElseThrow(() -> new Exception("Aide alimentaire introuvable !"));

        if (aide.getLivreur() == null || !aide.getLivreur().getIdUtilisateur().equals(livreur.getIdUtilisateur())) {
            throw new Exception("Le livreur n'est pas associe a cette aide alimentaire !");
        }

        if (!aide.getStatut().equals(StatutAideAlimentaire.EN_LIVRAISON)) {
            throw new Exception("Seule une aide EN_LIVRAISON peut etre finalisee !");
        }

        aide.setStatut(StatutAideAlimentaire.LIVREE);
        livreur.setStatutLivreur(StatutLivreur.Disponible);

        livreurRepository.save(livreur);
        return convertToResponse(aideAlimentaireRepository.save(aide));
    }

    public List<AideAlimentaireResponse> getAidesBeneficiaire(Long idBeneficiaire) throws Exception {
        BeneficiaireEntity beneficiaire = beneficiaireRepository.findById(idBeneficiaire)
                .orElseThrow(() -> new Exception("Beneficiaire introuvable !"));

        return aideAlimentaireRepository.findByBeneficiaireOrderByDateCreationDesc(beneficiaire)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<AideAlimentaireResponse> getAidesAssociation(String emailAssociation) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailAssociation);
        if (!(utilisateur instanceof AssociationEntity association)) {
            throw new Exception("Association connectee introuvable !");
        }

        return aideAlimentaireRepository.findByAssociationOrderByDateCreationDesc(association)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<AideAlimentaireResponse> getAidesDisponiblesLivreur() {
        return aideAlimentaireRepository.findByStatutAndLivreurIsNullOrderByDateCreationDesc(StatutAideAlimentaire.PREPAREE)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional
    public AideAlimentaireResponse declarerAideRecue(Long idAide, String emailBeneficiaire) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailBeneficiaire);
        if (!(utilisateur instanceof BeneficiaireEntity beneficiaire)) {
            throw new Exception("Beneficiaire connecte introuvable !");
        }

        AideAlimentaireEntity aide = aideAlimentaireRepository.findById(idAide)
                .orElseThrow(() -> new Exception("Aide alimentaire introuvable !"));

        if (!aide.getBeneficiaire().getIdUtilisateur().equals(beneficiaire.getIdUtilisateur())) {
            throw new Exception("Cette aide ne vous appartient pas !");
        }

        if (!aide.getStatut().equals(StatutAideAlimentaire.EN_LIVRAISON)) {
            throw new Exception("Seule une aide en livraison peut etre declaree recue !");
        }

        aide.setStatut(StatutAideAlimentaire.LIVREE);
        if (aide.getLivreur() != null) {
            aide.getLivreur().setStatutLivreur(StatutLivreur.Disponible);
            livreurRepository.save(aide.getLivreur());
        }

        return convertToResponse(aideAlimentaireRepository.save(aide));
    }

    public AideAlimentaireResponse getAide(Long idAide) throws Exception {
        AideAlimentaireEntity aide = aideAlimentaireRepository.findById(idAide)
                .orElseThrow(() -> new Exception("Aide alimentaire introuvable !"));
        return convertToResponse(aide);
    }

    private void verifierLigneEtStock(LigneAideRequest ligne, StockAlimentaireEntity stock) throws Exception {
        if (ligne.getNomProduit() == null || ligne.getNomProduit().isBlank()) {
            throw new Exception("Le nom du produit est obligatoire !");
        }
        if (ligne.getQuantite() == null || ligne.getQuantite() <= 0) {
            throw new Exception("Quantite invalide pour : " + ligne.getNomProduit());
        }

        ProduitEntity produit = produitRepository
                .findByNomProduitAndStockAlimentaire(ligne.getNomProduit(), stock);
        if (produit == null) {
            throw new Exception("Stock insuffisant pour : " + ligne.getNomProduit()
                    + " (disponible: 0.0)");
        }
        if (produit.getQuantiteProduit() < ligne.getQuantite()) {
            throw new Exception("Stock insuffisant pour : " + ligne.getNomProduit()
                    + " (disponible: " + produit.getQuantiteProduit() + ")");
        }
    }

    private AideAlimentaireResponse convertToResponse(AideAlimentaireEntity aide) {
        List<LigneAideResponse> lignesResp = aide.getLignes().stream()
                .map(l -> LigneAideResponse.builder()
                        .idLigneAide(l.getIdLigneAide())
                        .nomProduit(l.getNomProduit())
                        .quantite(l.getQuantite())
                        .unite(l.getUnite())
                        .build())
                .toList();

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
                .lignes(lignesResp)
                .build();
    }
}
