package ma.emsi.PIGCA.beneficiaire.service;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.beneficiaire.dto.AssociationBeneficiaireResponse;
import ma.emsi.PIGCA.beneficiaire.dto.BeneficiaireRequest;
import ma.emsi.PIGCA.beneficiaire.dto.BeneficiaireResponse;
import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import ma.emsi.PIGCA.beneficiaire.repository.BeneficiaireRepository;
import ma.emsi.PIGCA.common.enums.RoleUtilisateur;
import ma.emsi.PIGCA.common.enums.StatutUtilisateur;
import ma.emsi.PIGCA.common.enums.StatutValidationBeneficiaire;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BeneficiaireService {

    private final BeneficiaireRepository beneficiaireRepository;
    private final AssociationRepository associationRepository;
    private final UtilisateurRepository utilisateurRepository;

    public BeneficiaireService(BeneficiaireRepository beneficiaireRepository,
                               AssociationRepository associationRepository,
                               UtilisateurRepository utilisateurRepository) {
        this.beneficiaireRepository = beneficiaireRepository;
        this.associationRepository = associationRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    public BeneficiaireResponse inscrireBeneficiaire(BeneficiaireRequest request) throws Exception {
        Optional<BeneficiaireEntity> existant = beneficiaireRepository.findByEmail(request.getEmail());
        if (existant.isPresent()) {
            throw new Exception("Un beneficiaire avec cet email existe deja !");
        }

        BeneficiaireEntity beneficiaire = new BeneficiaireEntity();
        beneficiaire.setNom(request.getNom());
        beneficiaire.setPrenom(request.getPrenom());
        beneficiaire.setEmail(request.getEmail());
        beneficiaire.setTelephone(request.getTelephone());
        beneficiaire.setAdresse(request.getAdresse());
        beneficiaire.setCodePostal(request.getCodePostal());
        beneficiaire.setVille(request.getVille());
        beneficiaire.setMotDePasse(request.getMotDePasse());
        beneficiaire.setDateInscription(LocalDate.now());
        beneficiaire.setStatut(StatutUtilisateur.Actif);
        beneficiaire.setRole(RoleUtilisateur.BENEFICIAIRE);
        beneficiaire.setTypeBeneficiaire(request.getTypeBeneficiaire());
        beneficiaire.setNombrePersonnes(request.getNombrePersonnes());
        beneficiaire.setNomOrganisation(request.getNomOrganisation());
        beneficiaire.setSituationSociale(request.getSituationSociale());
        beneficiaire.setDescriptionBesoins(request.getDescriptionBesoins());
        beneficiaire.setStatutValidation(StatutValidationBeneficiaire.EN_ATTENTE);

        return convertToResponse(beneficiaireRepository.save(beneficiaire));
    }

    public BeneficiaireResponse validerBeneficiaire(Long idBeneficiaire) throws Exception {
        BeneficiaireEntity beneficiaire = beneficiaireRepository.findById(idBeneficiaire)
                .orElseThrow(() -> new Exception("Beneficiaire introuvable !"));

        beneficiaire.setStatutValidation(StatutValidationBeneficiaire.VALIDE);
        return convertToResponse(beneficiaireRepository.save(beneficiaire));
    }

    public List<BeneficiaireResponse> listerBeneficiaires() {
        return beneficiaireRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<AssociationBeneficiaireResponse> listerAssociationsPourBeneficiaire(String emailBeneficiaire) throws Exception {
        BeneficiaireEntity beneficiaire = getBeneficiaireConnecte(emailBeneficiaire);

        return associationRepository.findByStatut(StatutUtilisateur.Actif)
                .stream()
                .map(a -> toAssociationResponse(a, isBeneficiaireInAssociation(a, beneficiaire.getIdUtilisateur())))
                .toList();
    }

    @Transactional
    public AssociationBeneficiaireResponse demanderAssociation(Long idAssociation, String emailBeneficiaire) throws Exception {
        BeneficiaireEntity beneficiaire = getBeneficiaireConnecte(emailBeneficiaire);
        AssociationEntity association = associationRepository.findById(idAssociation)
                .orElseThrow(() -> new Exception("Association introuvable !"));

        if (!association.getStatut().equals(StatutUtilisateur.Actif)) {
            throw new Exception("Cette association n'est pas active !");
        }

        if (!isBeneficiaireInAssociation(association, beneficiaire.getIdUtilisateur())) {
            String current = association.getListeBeneficieres();
            String id = String.valueOf(beneficiaire.getIdUtilisateur());
            association.setListeBeneficieres(current == null || current.isBlank() ? id : current + "," + id);
            associationRepository.save(association);
        }

        beneficiaire.setStatutValidation(StatutValidationBeneficiaire.VALIDE);
        beneficiaireRepository.save(beneficiaire);

        return toAssociationResponse(association, true);
    }

    public List<BeneficiaireResponse> listerBeneficiairesAssociation(Long idAssociation) throws Exception {
        AssociationEntity association = associationRepository.findById(idAssociation)
                .orElseThrow(() -> new Exception("Association introuvable !"));

        return parseBeneficiaireIds(association)
                .stream()
                .map(beneficiaireRepository::findById)
                .filter(Optional::isPresent)
                .map(Optional::get)
                .map(this::convertToResponse)
                .toList();
    }

    private BeneficiaireEntity getBeneficiaireConnecte(String emailBeneficiaire) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailBeneficiaire);
        if (!(utilisateur instanceof BeneficiaireEntity beneficiaire)) {
            throw new Exception("Beneficiaire connecte introuvable !");
        }
        return beneficiaire;
    }

    private boolean isBeneficiaireInAssociation(AssociationEntity association, Long idBeneficiaire) {
        return parseBeneficiaireIds(association).contains(idBeneficiaire);
    }

    private List<Long> parseBeneficiaireIds(AssociationEntity association) {
        String value = association.getListeBeneficieres();
        if (value == null || value.isBlank()) {
            return List.of();
        }

        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(s -> s.matches("\\d+"))
                .map(Long::valueOf)
                .collect(Collectors.toList());
    }

    private AssociationBeneficiaireResponse toAssociationResponse(AssociationEntity a, boolean inscrit) {
        return AssociationBeneficiaireResponse.builder()
                .idAssociation(a.getIdUtilisateur())
                .nomAssociation(a.getNomAssociation())
                .email(a.getEmail())
                .telephone(a.getTelephone())
                .adresse(a.getAdresse())
                .ville(a.getVille())
                .beneficiaireInscrit(inscrit)
                .build();
    }

    private BeneficiaireResponse convertToResponse(BeneficiaireEntity b) {
        return BeneficiaireResponse.builder()
                .idUtilisateur(b.getIdUtilisateur())
                .nom(b.getNom())
                .prenom(b.getPrenom())
                .email(b.getEmail())
                .telephone(b.getTelephone())
                .adresse(b.getAdresse())
                .codePostal(b.getCodePostal())
                .ville(b.getVille())
                .typeBeneficiaire(b.getTypeBeneficiaire())
                .nombrePersonnes(b.getNombrePersonnes())
                .nomOrganisation(b.getNomOrganisation())
                .situationSociale(b.getSituationSociale())
                .descriptionBesoins(b.getDescriptionBesoins())
                .statutValidation(b.getStatutValidation())
                .dateInscription(b.getDateInscription())
                .build();
    }
}
