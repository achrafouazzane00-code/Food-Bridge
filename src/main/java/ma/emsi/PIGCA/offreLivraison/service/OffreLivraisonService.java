package ma.emsi.PIGCA.offreLivraison.service;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.administrateur.service.EmailService;
import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;
import ma.emsi.PIGCA.aide_alimentaire.repository.AideAlimentaireRepository;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.collecte.repository.CollecteRepository;
import ma.emsi.PIGCA.common.enums.StatutAideAlimentaire;
import ma.emsi.PIGCA.common.enums.StatutCollecte;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.StatutLivreur;
import ma.emsi.PIGCA.common.enums.StatutOffreLivraison;
import ma.emsi.PIGCA.don.dto.DonResponse;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.livreur.repository.LivreurRepository;
import ma.emsi.PIGCA.offreLivraison.dto.OffreLivraisonRequest;
import ma.emsi.PIGCA.offreLivraison.dto.OffreLivraisonResponse;
import ma.emsi.PIGCA.offreLivraison.entity.OffreLivraisonEntity;
import ma.emsi.PIGCA.offreLivraison.repository.OffreLivraisonRepository;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OffreLivraisonService {

    //injection de dependences

    private final OffreLivraisonRepository offreLivraisonRepository;
    private final CollecteRepository collecteRepository;
    private final LivreurRepository livreurRepository;
    private final AssociationRepository associationRepository;
    private final DonRepository donRepository;
    private final AideAlimentaireRepository aideAlimentaireRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final EmailService emailService;

    //constructeur des objets
    public OffreLivraisonService(OffreLivraisonRepository offreLivraisonRepository, CollecteRepository collecteRepository, LivreurRepository livreurRepository, AssociationRepository associationRepository, DonRepository donRepository, AideAlimentaireRepository aideAlimentaireRepository, UtilisateurRepository utilisateurRepository, EmailService emailService){
        this.offreLivraisonRepository = offreLivraisonRepository;
        this.collecteRepository = collecteRepository;
        this.livreurRepository = livreurRepository;
        this.associationRepository = associationRepository;
        this.donRepository = donRepository;
        this.aideAlimentaireRepository = aideAlimentaireRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.emailService = emailService;
    }

    //Logique metier de la classe
    //Permet l'ajout d'une nouvelle offre
    public OffreLivraisonResponse ajouterOffreLivraison(OffreLivraisonRequest offreLivraisonRequest)throws Exception{

        if (offreLivraisonRequest.getPrixLivraison() == null || offreLivraisonRequest.getPrixLivraison() < 0) {
            throw new Exception("Le prix ne peut pas etre negatif !!!");
        }

        Long idLivreur = offreLivraisonRequest.getLivreur();
        Long idCollecte = offreLivraisonRequest.getIdCollecte() != null
                ? offreLivraisonRequest.getIdCollecte()
                : offreLivraisonRequest.getCollecte();
        Long idAide = offreLivraisonRequest.getIdAide();

        LivreurEntity livreurExistant = livreurRepository.findById(idLivreur)
                .orElseThrow(()-> new Exception("Le livreur est introuvable !!!"));

        if (idAide != null) {
            return ajouterOffreAide(offreLivraisonRequest, livreurExistant, idAide);
        }

        CollecteEntity collecteExistante = collecteRepository.findById(idCollecte)
                .orElseThrow(()-> new Exception("La collecte est introuvable !!!"));

        if (!livreurExistant.getStatutLivreur().equals(StatutLivreur.Disponible)){
            throw new Exception("Le Livreur est non disponible !!!");
        }

        if (!collecteExistante.getStatutCollecte().equals(StatutCollecte.En_cours_de_recherche_livreur)){
            throw new Exception("La collecte n'a pas besoin de livreur !!!");
        }

        if (offreLivraisonRepository.existsByCollecteAndLivreur(collecteExistante, livreurExistant)) {
            throw new Exception("Vous avez deja propose une offre pour cette collecte !!!");
        }

        OffreLivraisonEntity offreLivraison = new OffreLivraisonEntity();

        offreLivraison.setCollecte(collecteExistante);
        offreLivraison.setLivreur(livreurExistant);
        offreLivraison.setPrixLivraison(offreLivraisonRequest.getPrixLivraison());
        offreLivraison.setDateOffreLivraison(LocalDateTime.now());
        offreLivraison.setMessage(
                offreLivraisonRequest.getMessage() != null
                        ? offreLivraisonRequest.getMessage()
                        : (offreLivraisonRequest.getCommentaire() != null ? offreLivraisonRequest.getCommentaire() : "Offre proposee par le livreur")
        );
        offreLivraison.setDureeEstimee(offreLivraisonRequest.getDureeEstimee());
        offreLivraison.setDisponibilite(offreLivraisonRequest.getDisponibilite());
        offreLivraison.setCommentaire(offreLivraisonRequest.getCommentaire());
        offreLivraison.setStatutOffreLivraison(StatutOffreLivraison.EN_ATTENTE);

        OffreLivraisonEntity savedOffre = offreLivraisonRepository.save(offreLivraison);

        return convertToResponse(savedOffre);
    }

    private OffreLivraisonResponse ajouterOffreAide(OffreLivraisonRequest request, LivreurEntity livreur, Long idAide) throws Exception {
        AideAlimentaireEntity aide = aideAlimentaireRepository.findById(idAide)
                .orElseThrow(() -> new Exception("L'aide alimentaire est introuvable !!!"));

        if (!livreur.getStatutLivreur().equals(StatutLivreur.Disponible)){
            throw new Exception("Le Livreur est non disponible !!!");
        }

        if (!aide.getStatut().equals(StatutAideAlimentaire.PREPAREE) || aide.getLivreur() != null) {
            throw new Exception("Cette aide alimentaire n'a pas besoin de livreur !!!");
        }

        if (offreLivraisonRepository.existsByAideAlimentaireAndLivreur(aide, livreur)) {
            throw new Exception("Vous avez deja propose une offre pour cette aide alimentaire !!!");
        }

        OffreLivraisonEntity offre = new OffreLivraisonEntity();
        offre.setAideAlimentaire(aide);
        offre.setLivreur(livreur);
        offre.setPrixLivraison(request.getPrixLivraison());
        offre.setDateOffreLivraison(LocalDateTime.now());
        offre.setMessage(
                request.getMessage() != null
                        ? request.getMessage()
                        : (request.getCommentaire() != null ? request.getCommentaire() : "Offre proposee par le livreur")
        );
        offre.setDureeEstimee(request.getDureeEstimee());
        offre.setDisponibilite(request.getDisponibilite());
        offre.setCommentaire(request.getCommentaire());
        offre.setStatutOffreLivraison(StatutOffreLivraison.EN_ATTENTE);

        return convertToResponse(offreLivraisonRepository.save(offre));
    }

    public OffreLivraisonResponse ajouterOffreLivraisonDepuisLivreur(OffreLivraisonRequest offreLivraisonRequest, String emailLivreur) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailLivreur);
        if (!(utilisateur instanceof LivreurEntity livreur)) {
            throw new Exception("Livreur connecte introuvable !!!");
        }

        offreLivraisonRequest.setLivreur(livreur.getIdUtilisateur());
        return ajouterOffreLivraison(offreLivraisonRequest);
    }

    public List<OffreLivraisonResponse> getOffresLivreur(String emailLivreur) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailLivreur);
        if (!(utilisateur instanceof LivreurEntity livreur)) {
            throw new Exception("Livreur connecte introuvable !!!");
        }

        return offreLivraisonRepository.findByLivreurOrderByDateOffreLivraisonDesc(livreur)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public OffreLivraisonResponse accepterOffreParAssociationConnectee(Long idOffreLivraison, String emailAssociation) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailAssociation);
        if (!(utilisateur instanceof AssociationEntity association)) {
            throw new Exception("Association connectee introuvable !!!");
        }

        OffreLivraisonEntity offre = offreLivraisonRepository.findById(idOffreLivraison)
                .orElseThrow(() -> new Exception("Le offre de livraison est introuvable!!!"));
        if (offre.getAideAlimentaire() != null) {
            return validerOffreAideLivraison(offre, association);
        }

        return validerOffreLivraison(idOffreLivraison, association.getIdUtilisateur());
    }

    @Transactional
    public OffreLivraisonResponse validerOffreAideLivraison(OffreLivraisonEntity offreExistante, AssociationEntity association) throws Exception {
        AideAlimentaireEntity aide = offreExistante.getAideAlimentaire();
        LivreurEntity livreur = offreExistante.getLivreur();

        if (!aide.getAssociation().getIdUtilisateur().equals(association.getIdUtilisateur())) {
            throw new Exception("Cette aide alimentaire n'appartient pas a votre association !!!");
        }

        if (!aide.getStatut().equals(StatutAideAlimentaire.PREPAREE)) {
            throw new Exception("Le statut de l'aide alimentaire est inconvenable !!!");
        }

        if (!offreExistante.getStatutOffreLivraison().equals(StatutOffreLivraison.EN_ATTENTE)) {
            throw new Exception("Votre StatutOffreLivraison est inconvenable !!!");
        }

        if (aide.getLivreur() != null) {
            throw new Exception("Un livreur est deja affecte pour cette aide alimentaire !!!");
        }

        offreExistante.setStatutOffreLivraison(StatutOffreLivraison.ACCEPTEE);
        List<OffreLivraisonEntity> offresAide = offreLivraisonRepository.findByAideAlimentaire(aide);
        for (OffreLivraisonEntity offre : offresAide) {
            if (!offreExistante.getIdOffreLivraison().equals(offre.getIdOffreLivraison())) {
                offre.setStatutOffreLivraison(StatutOffreLivraison.REFUSEE);
            }
        }
        offreLivraisonRepository.saveAll(offresAide);

        aide.setLivreur(livreur);
        aide.setStatut(StatutAideAlimentaire.PREPAREE);

        aideAlimentaireRepository.save(aide);

        try {
            emailService.envoyerEmailOffreAcceptee(
                    livreur.getEmail(),
                    livreur.getPrenom() + " " + livreur.getNom(),
                    aide.getIdAide()
            );
        } catch (Exception ignored) {
        }

        return convertToResponse(offreExistante);
    }

    //Permet de valider l'offre par l'association , prudence l'utilisation des transactions
    @Transactional
    public OffreLivraisonResponse validerOffreLivraison(Long idOffreLivraison, Long idAssociation) throws Exception{

        OffreLivraisonEntity offreExistante = offreLivraisonRepository.findById(idOffreLivraison)
                .orElseThrow(()-> new Exception("Le offre de livraison est introuvable!!!") );

        AssociationEntity associationExistante = associationRepository.findById(idAssociation)
                .orElseThrow(()-> new Exception("La association est introuvable!!!") );

        CollecteEntity collecte = offreExistante.getCollecte();
        LivreurEntity livreur =  offreExistante.getLivreur();
        DonEntity don = offreExistante.getCollecte().getDon();

        if (!collecte.getAssociation().getIdUtilisateur().equals(idAssociation)){
            throw new Exception("Votre Association n'est pas l'adoptante de cette collecte!!!");
        }

        if(!collecte.getStatutCollecte().equals(StatutCollecte.En_cours_de_recherche_livreur)){
            throw new Exception("Le statut de la collecte est inconvenable !!!");
        }

        if(!offreExistante.getStatutOffreLivraison().equals(StatutOffreLivraison.EN_ATTENTE)){
            throw new Exception("Votre StatutOffreLivraison est inconvenable !!!");
        }

        if (collecte.getLivreur() != null){
            throw new Exception("Un livreur est deja affecté pour cette collecte !!!");
        }

        offreExistante.setStatutOffreLivraison(StatutOffreLivraison.ACCEPTEE);

        List<OffreLivraisonEntity> touteOffreDeCollecte = offreLivraisonRepository.findByCollecte(collecte);


        for (OffreLivraisonEntity offre : touteOffreDeCollecte) {
            if (!offreExistante.getIdOffreLivraison().equals(offre.getIdOffreLivraison())){
                offre.setStatutOffreLivraison(StatutOffreLivraison.REFUSEE);}
        }
        offreLivraisonRepository.saveAll(touteOffreDeCollecte);

        collecte.setLivreur(livreur);
        collecte.setStatutCollecte(StatutCollecte.Planifiée);
        don.setStatut(StatutDon.Adopté);

        offreLivraisonRepository.save(offreExistante);
        collecteRepository.save(collecte);
        donRepository.save(don);

        try {
            emailService.envoyerEmailOffreAcceptee(
                    livreur.getEmail(),
                    livreur.getPrenom() + " " + livreur.getNom(),
                    collecte.getIdCollecte()
            );
        } catch (Exception ignored) {
            // L'acceptation de l'offre ne doit pas echouer si le serveur mail est indisponible.
        }

        return convertToResponse(offreExistante);
    }

    private OffreLivraisonResponse convertToResponse(OffreLivraisonEntity offre){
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

    private Double totalQuantiteAide(AideAlimentaireEntity aide) {
        if (aide == null || aide.getLignes() == null) {
            return null;
        }
        return aide.getLignes().stream()
                .map(l -> l.getQuantite() == null ? 0.0 : l.getQuantite())
                .reduce(0.0, Double::sum);
    }

}
