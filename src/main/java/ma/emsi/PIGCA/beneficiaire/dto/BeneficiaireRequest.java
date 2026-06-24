package ma.emsi.PIGCA.beneficiaire.dto;

import lombok.Data;
import ma.emsi.PIGCA.common.enums.SituationSociale;
import ma.emsi.PIGCA.common.enums.TypeBeneficiaire;

@Data
public class BeneficiaireRequest {
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String adresse;
    private String codePostal;
    private String ville;
    private String motDePasse;
    private TypeBeneficiaire typeBeneficiaire;
    private Integer nombrePersonnes;
    private String nomOrganisation;
    private SituationSociale situationSociale;
    private String descriptionBesoins;
}