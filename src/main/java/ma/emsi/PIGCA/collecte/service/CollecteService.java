package ma.emsi.PIGCA.collecte.service;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.collecte.dto.ClotureCollecteRequest;
import ma.emsi.PIGCA.collecte.dto.CollecteRequest;
import ma.emsi.PIGCA.collecte.dto.CollecteResponse;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.collecte.repository.CollecteRepository;
import ma.emsi.PIGCA.common.enums.StatutCollecte;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.StatutLivreur;
import ma.emsi.PIGCA.common.enums.StatutValidationAssociation;
import ma.emsi.PIGCA.common.enums.StatutValidationSanitaire;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.livreur.repository.LivreurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class CollecteService {

    private final DonRepository donRepository;
    private final AssociationRepository associationRepository;
    private final CollecteRepository collecteRepository;
    private final LivreurRepository livreurRepository;

    public CollecteService(DonRepository donRepository,
                           AssociationRepository associationRepository,
                           CollecteRepository collecteRepository,
                           LivreurRepository livreurRepository) {
        this.donRepository = donRepository;
        this.associationRepository = associationRepository;
        this.collecteRepository = collecteRepository;
        this.livreurRepository = livreurRepository;
    }

    @Transactional
    public CollecteResponse creerCollecte(CollecteRequest request) throws Exception {

        AssociationEntity associationExistante = associationRepository.findById(request.getIdAssociation())
                .orElseThrow(() -> new Exception("Association introuvable !!!"));

        DonEntity donExistant = donRepository.findById(request.getIdDon())
                .orElseThrow(() -> new Exception("Don introuvable !!!"));

        if (!donExistant.getStatut().equals(StatutDon.Adopt\u00e9)) {
            throw new Exception("Le statut du don est inconvenable !!!");
        }

        if (!associationExistante.getStatutValidation().equals(StatutValidationAssociation.Valid\u00e9)) {
            throw new Exception("Le statut d'association bloque la procedure !!!");
        }

        if (!donExistant.getAssociationAdoptante().getIdUtilisateur().equals(request.getIdAssociation())) {
            throw new Exception("L'association n'est pas adoptante de ce don !!!");
        }

        if (donExistant.getDatePeremption().isBefore(LocalDate.now())) {
            throw new Exception("Le don a depasse sa date d'expiration !!!");
        }

        if (donExistant.getCollecte() != null) {
            throw new Exception("Ce don possede deja une collecte !!!");
        }

        CollecteEntity newCollecte = new CollecteEntity();
        newCollecte.setAssociation(associationExistante);
        newCollecte.setDateDebut(LocalDate.now().atStartOfDay());
        newCollecte.setQuantitePrevue(request.getQuantitePrevue());
        newCollecte.setDon(donExistant);
        newCollecte.setDateFin(null);
        newCollecte.setLivreur(null);
        newCollecte.setStatutCollecte(StatutCollecte.En_cours_de_recherche_livreur);
        newCollecte.setQuantiteReelle(null);
        newCollecte.setPointsCollecte(request.getPointsCollecte());
        newCollecte.setNotes(request.getNotes());
        newCollecte.setTauxReussite(null);

        CollecteEntity savedCollecte = collecteRepository.save(newCollecte);
        return convertToResponse(savedCollecte);
    }

    @Transactional
    public CollecteResponse demarrerCollecte(Long idLivreur, Long idCollecte) throws Exception {

        LivreurEntity livreurExistant = livreurRepository.findById(idLivreur)
                .orElseThrow(() -> new Exception("Livreur introuvable !!!"));

        CollecteEntity collecteExistante = collecteRepository.findById(idCollecte)
                .orElseThrow(() -> new Exception("Collecte introuvable !!!"));

        if (collecteExistante.getLivreur() == null || !collecteExistante.getLivreur().equals(livreurExistant)) {
            throw new Exception("Le livreur n'est pas associe a cette collecte !!!");
        }

        if (!collecteExistante.getStatutCollecte().equals(StatutCollecte.Planifi\u00e9e)) {
            throw new Exception("Le statut de collecte est invalide !!!");
        }

        if (!livreurExistant.getStatutLivreur().equals(StatutLivreur.Disponible)) {
            throw new Exception("Le livreur a deja une livraison en cours !!!");
        }

        collecteExistante.setStatutCollecte(StatutCollecte.En_cours_de_livraison);
        livreurExistant.setStatutLivreur(StatutLivreur.En_mission_de_livraison);
        DonEntity don = collecteExistante.getDon();
        don.setStatut(StatutDon.En_livraison);
        livreurRepository.save(livreurExistant);
        donRepository.save(don);
        CollecteEntity savedCollecte = collecteRepository.save(collecteExistante);

        return convertToResponse(savedCollecte);
    }

    @Transactional
    public CollecteResponse cloturerCollecte(ClotureCollecteRequest request, Long idLivreur, Long idCollecte) throws Exception {

        CollecteEntity collecteExistante = collecteRepository.findById(idCollecte)
                .orElseThrow(() -> new Exception("Collecte introuvable !!!"));

        if (collecteExistante.getLivreur() == null) {
            throw new Exception("Aucun livreur n'est affecte a cette collecte !!!");
        }

        LivreurEntity livreurExistant = livreurRepository.findById(idLivreur)
                .orElseThrow(() -> new Exception("Livreur introuvable !!!"));

        DonEntity don = donRepository.findById(collecteExistante.getDon().getIdDon())
                .orElseThrow(() -> new Exception("Don introuvable !!!"));

        if (!collecteExistante.getLivreur().getIdUtilisateur().equals(idLivreur)) {
            throw new Exception("Le livreur n'est pas associe a cette collecte !!!");
        }

        if (!collecteExistante.getStatutCollecte().equals(StatutCollecte.En_cours_de_livraison)) {
            throw new Exception("Le statutCollecte n'est pas valide !!!");
        }

        if (request.getQuantiteReelle() == null || request.getQuantiteReelle() <= 0) {
            throw new Exception("La quantiteReelle n'est pas valide !!!");
        }

        collecteExistante.setQuantiteReelle(request.getQuantiteReelle());
        collecteExistante.setDateFin(LocalDateTime.now());
        collecteExistante.setNotes(request.getNotes());
        collecteExistante.setTauxReussite(request.getTauxReussite());
        livreurExistant.setStatutLivreur(StatutLivreur.Disponible);
        collecteExistante.setStatutCollecte(StatutCollecte.Compl\u00e9t\u00e9e);
        don.setStatut(StatutDon.En_validation_sanitaire);
        don.setValidationSanitaire(StatutValidationSanitaire.EN_ATTENTE);

        livreurRepository.save(livreurExistant);
        donRepository.save(don);
        CollecteEntity savedCollecte = collecteRepository.save(collecteExistante);

        return convertToResponse(savedCollecte);
    }

    @Transactional
    public CollecteResponse confirmerLivraisonCollecte(Long idCollecte) throws Exception {

        CollecteEntity collecteExistante = collecteRepository.findById(idCollecte)
                .orElseThrow(() -> new Exception("Collecte introuvable !!!"));

        LivreurEntity livreur = collecteExistante.getLivreur();
        if (livreur == null) {
            throw new Exception("Aucun livreur n'est affecte a cette collecte !!!");
        }

        if (!collecteExistante.getStatutCollecte().equals(StatutCollecte.En_cours_de_livraison)
                && !collecteExistante.getStatutCollecte().equals(StatutCollecte.Planifi\u00e9e)) {
            throw new Exception("Le statutCollecte n'est pas valide !!!");
        }

        DonEntity don = collecteExistante.getDon();
        collecteExistante.setQuantiteReelle(
                collecteExistante.getQuantiteReelle() != null
                        ? collecteExistante.getQuantiteReelle()
                        : collecteExistante.getQuantitePrevue()
        );
        collecteExistante.setDateFin(LocalDateTime.now());
        collecteExistante.setStatutCollecte(StatutCollecte.Compl\u00e9t\u00e9e);
        don.setStatut(StatutDon.En_validation_sanitaire);
        don.setValidationSanitaire(StatutValidationSanitaire.EN_ATTENTE);
        livreur.setStatutLivreur(StatutLivreur.Disponible);

        livreurRepository.save(livreur);
        donRepository.save(don);
        CollecteEntity savedCollecte = collecteRepository.save(collecteExistante);

        return convertToResponse(savedCollecte);
    }

    public java.util.List<CollecteResponse> getCollectesLivreur(Long idLivreur) throws Exception {
        LivreurEntity livreur = livreurRepository.findById(idLivreur)
                .orElseThrow(() -> new Exception("Livreur introuvable !!!"));

        return collecteRepository.findByLivreurOrderByDateDebutDesc(livreur)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public java.util.List<CollecteResponse> getCollectesEnRechercheLivreur() {
        return collecteRepository.findByStatutCollecteOrderByDateDebutDesc(StatutCollecte.En_cours_de_recherche_livreur)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private CollecteResponse convertToResponse(CollecteEntity collecte) {
        return CollecteResponse.builder()
                .idCollecte(collecte.getIdCollecte())
                .idAssociation(collecte.getAssociation().getIdUtilisateur())
                .nomAssociation(collecte.getAssociation().getNomAssociation())
                .idDon(collecte.getDon().getIdDon())
                .statutDon(collecte.getDon().getStatut())
                .idLivreur(collecte.getLivreur() != null ? collecte.getLivreur().getIdUtilisateur() : null)
                .typeAliment(collecte.getDon().getTypeAliment())
                .unite(collecte.getDon().getUnite())
                .datePeremption(collecte.getDon().getDatePeremption())
                .localisation(collecte.getDon().getLocalisation())
                .latitude(collecte.getDon().getLatitude())
                .longitude(collecte.getDon().getLongitude())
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
}
