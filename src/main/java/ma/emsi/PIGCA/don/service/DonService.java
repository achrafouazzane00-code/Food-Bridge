package ma.emsi.PIGCA.don.service;

import ma.emsi.PIGCA.administrateur.entity.AdministrateurEntity;
import ma.emsi.PIGCA.administrateur.repository.AdministrateurRepository;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.common.enums.*;
import ma.emsi.PIGCA.don.dto.DonRequest;
import ma.emsi.PIGCA.don.dto.DonResponse;
import ma.emsi.PIGCA.don.dto.ValidationSanitaireRequest;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;
import ma.emsi.PIGCA.donateur.repository.DonateurRepository;
import ma.emsi.PIGCA.stockAlimentaire.repository.StockAlimentaireRepository;
import ma.emsi.PIGCA.stockAlimentaire.service.StockAlimentaireService;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class DonService {
    //injection dependencies
    private final DonRepository donRepository;
    private final DonateurRepository donateurRepository;
    private final AdministrateurRepository administrateurRepository;
    private final AssociationRepository associationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final StockAlimentaireRepository stockAlimentaireRepository;
    private final StockAlimentaireService stockAlimentaireService;
    //Hada Constructeur
    public DonService(DonRepository donRepository, DonateurRepository donateurRepository, AdministrateurRepository administrateurRepository, AssociationRepository associationRepository, UtilisateurRepository utilisateurRepository, StockAlimentaireRepository stockAlimentaireRepository, StockAlimentaireService stockAlimentaireService) {
        this.donRepository = donRepository;
        this.donateurRepository = donateurRepository;
        this.administrateurRepository = administrateurRepository;
        this.associationRepository = associationRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.stockAlimentaireRepository = stockAlimentaireRepository;
        this.stockAlimentaireService = stockAlimentaireService;
    }

    //Ajouter un nouveau don avec un donateur existant
    public DonResponse ajouterDon(DonRequest request, String email) throws Exception {



        if (request.getQuantite() == null || request.getQuantite() <= 0) {
            throw new Exception("Quantité illogique");
        }

        if (request.getDatePeremption().isBefore(LocalDate.now())) {
            throw new Exception("Date péremption don expirée !!!");
        }

        if (request.getUrlPhoto1() == null || request.getUrlPhoto1().equals("")) {
            throw new Exception("La url photo d'une photo est obligatoire");
        }
        Optional<DonateurEntity> existance_Donateur;
        DonateurEntity donateurEntity = (DonateurEntity) utilisateurRepository.findByEmail(email);
        if (donateurEntity == null) {
            throw new Exception("Donateur introuvable");
        }



        DonEntity newDon = new DonEntity();
        newDon.setDonateur(donateurEntity);//je ne sais pas quoi faire ici
        newDon.setTypeAliment(request.getTypeAliment());
        newDon.setQuantite(request.getQuantite());
        newDon.setUnite(request.getUnite());
        newDon.setDatePublication(LocalDate.now());
        newDon.setDatePeremption(request.getDatePeremption());
        newDon.setLocalisation(request.getLocalisation());
        newDon.setLatitude(request.getLatitude());
        newDon.setLongitude(request.getLongitude());
        newDon.setStatut(StatutDon.En_attente_de_validation);
        newDon.setDescription(request.getDescription());
        newDon.setEtatAliment(request.getEtatAliment());
        newDon.setUrlPhoto1(request.getUrlPhoto1());
        newDon.setUrlPhoto2(request.getUrlPhoto2());
        newDon.setUrlPhoto3(request.getUrlPhoto3());
        newDon.setDateValidationAdmin(null);
        newDon.setAdministrateurValideur(null);
        newDon.setNotes(request.getNotes());
        newDon.setMotifRefus(null);

        DonEntity savedDon = donRepository.save(newDon);
        donateurEntity.setNombreDeDonPublies(
                donateurEntity.getNombreDeDonPublies() == null ? 1 : donateurEntity.getNombreDeDonPublies() + 1
        );
        donateurRepository.save(donateurEntity);
        return  DonResponse.builder()
                .idDon(savedDon.getIdDon())
                .nomDonateur(savedDon.getDonateur().getNom())
                .typeAliment(savedDon.getTypeAliment())
                .quantite(savedDon.getQuantite())
                .unite(savedDon.getUnite())
                .datePublication(savedDon.getDatePublication())
                .datePeremption(savedDon.getDatePeremption())
                .localisation(savedDon.getLocalisation())
                .statut(savedDon.getStatut())
                .description(savedDon.getDescription())
                .etatAliment(savedDon.getEtatAliment())
                .urlPhoto1(savedDon.getUrlPhoto1())
                .urlPhoto2(savedDon.getUrlPhoto2())
                .urlPhoto3(savedDon.getUrlPhoto3())
                .notes(savedDon.getNotes())
                .build();
    }

    public List<DonResponse> getMesDons(String email) {
        DonateurEntity donateur = (DonateurEntity) utilisateurRepository.findByEmail(email);
        List<DonEntity> dons = donRepository.findByDonateur(donateur);
        return dons.stream().map(this::convertToResponse).toList();
    }
    //Retourner les dons en totalitée
    public List<DonEntity> getAllDons(){
        return donRepository.findAll();
    }

    //L'admin peut valider un don en attente de validation
    @Transactional
    public DonResponse validerDon(Long idDon, Long idAdministrateur) throws Exception{

        DonEntity donExistant = donRepository.findById(idDon)
                .orElseThrow(()-> new Exception("Don introuvable !!!"));

        AdministrateurEntity adminExistant = administrateurRepository.findById(idAdministrateur)
                .orElseThrow(()-> new Exception("Administrateur introuvable !!!"));

        if (!donExistant.getStatut().equals(StatutDon.En_attente_de_validation)) {
            throw new Exception("Le don est déja traiter par un administrateur !!!");
        }

        if (LocalDate.now().isAfter(donExistant.getDatePeremption())) {
            throw new Exception("Les date sont erronées");
        }

        donExistant.setAdministrateurValideur(adminExistant);
        donExistant.setDateValidationAdmin(LocalDate.now());
        donExistant.setMotifRefus(null);
        donExistant.setStatut(StatutDon.Validé);

        incrementerScoreReputation(donExistant.getDonateur(), 10.0);
        donRepository.save(donExistant);
        DonResponse donResponse = new DonResponse();
        return DonResponse.builder()
                .idDon(donExistant.getIdDon())
                .nomDonateur(donExistant.getDonateur().getNom())
                .typeAliment(donExistant.getTypeAliment())
                .quantite(donExistant.getQuantite())
                .unite(donExistant.getUnite())
                .datePublication(donExistant.getDatePublication())
                .datePeremption(donExistant.getDatePeremption())
                .localisation(donExistant.getLocalisation())
                .statut(donExistant.getStatut())
                .description(donExistant.getDescription())
                .etatAliment(donExistant.getEtatAliment())
                .urlPhoto1(donExistant.getUrlPhoto1())
                .urlPhoto2(donExistant.getUrlPhoto2())
                .urlPhoto3(donExistant.getUrlPhoto3())
                .notes(donExistant.getNotes())
                .build();
    }

    //L'admin peut rejetter un don en attente de validation
    public DonResponse refuserDon(Long idDon, Long idAdministrateur, String motif) throws Exception{

        DonEntity donExistant = donRepository.findById(idDon)
                .orElseThrow(()-> new Exception("Don introuvable !!!"));

        AdministrateurEntity adminExistant = administrateurRepository.findById(idAdministrateur)
                .orElseThrow(()-> new Exception("Administrateur introuvable !!!"));

        if (!donExistant.getStatut().equals(StatutDon.En_attente_de_validation)) {
            throw new Exception("Le don est déja traiter par un administrateur !!!");
        }

        if (LocalDate.now().isAfter(donExistant.getDatePeremption())) {
            throw new Exception("Les date sont erronées");
        }

        donExistant.setAdministrateurValideur(adminExistant);
        donExistant.setDateValidationAdmin(LocalDate.now());
        donExistant.setMotifRefus(motif);
        donExistant.setStatut(StatutDon.Refusé);

        donRepository.save(donExistant);
        DonResponse donResponse = new DonResponse();
        return DonResponse.builder()
                .idDon(donExistant.getIdDon())
                .nomDonateur(donExistant.getDonateur().getNom())
                .typeAliment(donExistant.getTypeAliment())
                .quantite(donExistant.getQuantite())
                .unite(donExistant.getUnite())
                .datePublication(donExistant.getDatePublication())
                .datePeremption(donExistant.getDatePeremption())
                .localisation(donExistant.getLocalisation())
                .statut(donExistant.getStatut())
                .description(donExistant.getDescription())
                .etatAliment(donExistant.getEtatAliment())
                .urlPhoto1(donExistant.getUrlPhoto1())
                .urlPhoto2(donExistant.getUrlPhoto2())
                .urlPhoto3(donExistant.getUrlPhoto3())
                .notes(donExistant.getNotes())
                .motifRefus(motif)
                .build();
    }

    //Retourner les dons valides
    public List<DonResponse> recupererLesDonsValides(){

        List<DonEntity> dons = donRepository.findByStatutOrderByDatePeremptionAsc(StatutDon.Validé);
        List<DonResponse> donResponse = new ArrayList<>();
        for (DonEntity don : dons) {
             donResponse.add(convertToResponse(don));
        }
        return donResponse;
    }

    public List<DonEntity> recupererDonsValidesDepuisBaseDeDonnees() {
        return donRepository.findByStatutOrderByDatePeremptionAsc(StatutDon.Validé);
    }

    //Permet a une association d'adopté un don
    public DonResponse adopterUnDon(Long idDon, Long idAssociation) throws Exception{

        DonEntity donExistant = donRepository.findById(idDon)
                .orElseThrow(()-> new Exception("Don introuvabble !!!"));

        if(!donExistant.getStatut().equals(StatutDon.Validé)){
            throw new Exception("Le statut du don est non valide !!! ");
        }

        AssociationEntity association = associationRepository.findById(idAssociation)
                .orElseThrow(()-> new Exception("Le association introuvable !!!"));

        if(!association.getStatutValidation().equals(StatutValidationAssociation.Validé)){
            throw new Exception("Le association n'est pas encore validé !!! ");
        }

        if(donExistant.getDatePeremption().isBefore(LocalDate.now())){
            throw new Exception("Le don est expiré !!!");
        }

        if(donExistant.getStatut().equals(StatutDon.Adopté)) {
            throw new Exception("Ce don est déja réservé par une autre associaiton");
        }

        donExistant.setStatut(StatutDon.Adopté);
        donExistant.setAssociationAdoptante(association);

        donRepository.save(donExistant);
        DonResponse donResponse = new DonResponse();
        return convertToResponse(donExistant);
    }

    //Permet à une association d'annuler l'adoption d'un don
    public DonResponse annulerAdoptionDon(Long idDon, Long idAssociation) throws Exception{

        DonEntity donAdopté = donRepository.findById(idDon)
                .orElseThrow(()-> new Exception("Don introuvabble !!!"));

        if(!donAdopté.getStatut().equals(StatutDon.Adopté)){
            throw new Exception("impossible d'annuler l'adoption");
        }

        AssociationEntity associationAdoptante = associationRepository.findById(idAssociation)
                .orElseThrow(()-> new Exception("Le association introuvable !!!"));

        if(!donAdopté.getAssociationAdoptante().equals(associationAdoptante)){
            throw new Exception("Le don n'est pas adopté par votre association !!!");
        }

        donAdopté.setAssociationAdoptante(null);
        donAdopté.setStatut(StatutDon.Validé);

        DonEntity savedDon =  donRepository.save(donAdopté);
        return convertToResponse(savedDon);

    }

    //Permet la validation par sanitaire
    @Transactional
    public DonResponse validerSanitaireDon(Long idDon, Long idAssociation, ValidationSanitaireRequest request) throws Exception{


        DonEntity donExistant = donRepository.findById(idDon)
                .orElseThrow(()-> new Exception("Don introuvabble !!!"));

        AssociationEntity associationExistante = associationRepository.findById(idAssociation)
                .orElseThrow(()-> new Exception("Le association introuvable !!!"));

        if(!donExistant.getAssociationAdoptante().equals(associationExistante)){
            throw new Exception("L'association n'est pas adoptante du don sélectionné !!! ");
        }

        if(!donExistant.getStatut().equals(StatutDon.En_validation_sanitaire)){
            throw new Exception("Le statut du don est invalide !!! ");
        }

        donExistant.setStatut(StatutDon.Validé_par_sanitaire);
        donExistant.setNomDrSanitaire(request.getNomDrSanitaire());
        donExistant.setValidationSanitaire(StatutValidationSanitaire.VALIDE);
        donExistant.setNoteSanitaire(request.getNoteSanitaire());
        donExistant.setCommentaireSanitaire(request.getCommentaireSanitaire());

        donRepository.save(donExistant);
        stockAlimentaireService.entrerDonEnStock(donExistant);
        incrementerScoreReputation(donExistant.getDonateur(), 20.0);
        return convertToResponse(donExistant);
    }

    private void incrementerScoreReputation(DonateurEntity donateur, Double points) {
        donateur.setScoreReputation(
                donateur.getScoreReputation() == null ? points : donateur.getScoreReputation() + points
        );
        donateurRepository.save(donateur);
    }

    private DonResponse convertToResponse(DonEntity don){

        return DonResponse.builder()
                .idDon(don.getIdDon())
                .nomDonateur(don.getDonateur().getNom())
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
                .build();
    }

}
