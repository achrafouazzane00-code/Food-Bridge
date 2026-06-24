package ma.emsi.PIGCA.beneficiaire.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AssociationBeneficiaireResponse {
    private Long idAssociation;
    private String nomAssociation;
    private String email;
    private String telephone;
    private String adresse;
    private String ville;
    private Boolean beneficiaireInscrit;
}
