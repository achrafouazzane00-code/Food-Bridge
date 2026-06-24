package ma.emsi.PIGCA.beneficiaire.dto;

import lombok.Builder;
import lombok.Data;
import ma.emsi.PIGCA.common.enums.SituationSociale;
import ma.emsi.PIGCA.common.enums.StatutValidationBeneficiaire;
import ma.emsi.PIGCA.common.enums.TypeBeneficiaire;

import java.time.LocalDate;

@Data
@Builder
public class BeneficiaireResponse {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String adresse;
    private String codePostal;
    private String ville;
    private TypeBeneficiaire typeBeneficiaire;
    private Integer nombrePersonnes;
    private String nomOrganisation;
    private SituationSociale situationSociale;
    private String descriptionBesoins;
    private StatutValidationBeneficiaire statutValidation;
    private LocalDate dateInscription;
}
