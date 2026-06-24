package ma.emsi.PIGCA.association.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.common.enums.StatutValidationAssociation;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AssociationMeResponse {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String adresse;
    private String ville;
    private String role;
    private String statut;
    private LocalDate dateInscription;
    private String nomAssociation;
    private String siret;
    private String reponsableSanitaire;
    private LocalDate dateValidation;
    private String certificatSanitaire;
    private String listeBeneficieres;
    private Double capaciteDeStockage;
    private StatutValidationAssociation statutValidation;
    private String photoProfile;
    private Long totalDonsAdoptes;
    private Long totalCollectes;
    private Long totalCollectesEnCours;
    private Long totalCollectesTerminees;
    private Long totalDonsUrgents;
    private Long totalOffresEnAttente;
    private Long totalOffresAcceptees;
}
