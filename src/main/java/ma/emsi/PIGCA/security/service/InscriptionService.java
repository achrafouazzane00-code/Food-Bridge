package ma.emsi.PIGCA.security.service;

import lombok.RequiredArgsConstructor;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import ma.emsi.PIGCA.common.enums.RoleUtilisateur;
import ma.emsi.PIGCA.common.enums.SituationSociale;
import ma.emsi.PIGCA.common.enums.StatutLivreur;
import ma.emsi.PIGCA.common.enums.StatutUtilisateur;
import ma.emsi.PIGCA.common.enums.StatutValidationAssociation;
import ma.emsi.PIGCA.common.enums.StatutValidationBeneficiaire;
import ma.emsi.PIGCA.common.enums.TypeBeneficiaire;
import ma.emsi.PIGCA.common.enums.TypeDonateur;
import ma.emsi.PIGCA.common.enums.TypeVehicule;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.security.dto.InscriptionRequest;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class InscriptionService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    public UtilisateurEntity inscrire(InscriptionRequest request) {
        RoleUtilisateur role = RoleUtilisateur.valueOf(request.getRole());
        UtilisateurEntity utilisateur = construireUtilisateur(role, request);

        utilisateur.setNom(request.getNom());
        utilisateur.setPrenom(request.getPrenom());
        utilisateur.setEmail(request.getEmail());
        utilisateur.setTelephone(request.getTelephone());
        utilisateur.setAdresse(request.getAdresse());
        utilisateur.setCodePostal(request.getCodePostal());
        utilisateur.setVille(request.getVille());
        utilisateur.setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
        utilisateur.setDateInscription(LocalDate.now());
        utilisateur.setRole(role);

        if (role == RoleUtilisateur.DONATEUR || role == RoleUtilisateur.BENEFICIAIRE) {
            utilisateur.setStatut(StatutUtilisateur.Actif);
        } else {
            utilisateur.setStatut(StatutUtilisateur.en_attente_validation);
        }

        return utilisateurRepository.save(utilisateur);
    }

    private UtilisateurEntity construireUtilisateur(RoleUtilisateur role, InscriptionRequest request) {
        return switch (role) {
            case DONATEUR -> {
                DonateurEntity donateur = new DonateurEntity();
                donateur.setTypeDonateur(TypeDonateur.valueOf(request.getTypeDonateur()));
                donateur.setScoreReputation(0.0);
                donateur.setNombreDeDonPublies(0);
                yield donateur;
            }
            case ASSOCIATION -> {
                AssociationEntity association = new AssociationEntity();
                association.setNomAssociation(request.getNomAssociation());
                association.setStatutValidation(StatutValidationAssociation.En_attente_validation);
                association.setSiret(request.getSiret());
                yield association;
            }
            case LIVREUR -> {
                LivreurEntity livreur = new LivreurEntity();
                livreur.setNumPermis(request.getNumPermis());
                livreur.setStatutLivreur(StatutLivreur.Disponible);
                livreur.setVehicule(TypeVehicule.valueOf(request.getVehicule()));
                livreur.setCapaciteCharge(request.getCapaciteCharge());
                livreur.setNombreLivraisonEffectues(0);
                livreur.setTauxSuccesLivraison(0.0);
                yield livreur;
            }
            case BENEFICIAIRE -> {
                BeneficiaireEntity beneficiaire = new BeneficiaireEntity();
                beneficiaire.setTypeBeneficiaire(TypeBeneficiaire.valueOf(request.getTypeBeneficiaire()));
                beneficiaire.setNombrePersonnes(request.getNombrePersonnes());
                beneficiaire.setNomOrganisation(request.getNomOrganisation());
                beneficiaire.setSituationSociale(SituationSociale.valueOf(request.getSituationSociale()));
                beneficiaire.setDescriptionBesoins(request.getDescriptionBesoins());
                beneficiaire.setStatutValidation(StatutValidationBeneficiaire.EN_ATTENTE);
                yield beneficiaire;
            }
            default -> throw new IllegalArgumentException("Role non supporte : " + role);
        };
    }
}
