package ma.emsi.PIGCA.aide_alimentaire.dto;

import lombok.Data;
import ma.emsi.PIGCA.ligne_aide.dto.LigneAideRequest;

import java.util.List;

@Data
public class AideAlimentaireRequest {
    private Long idAssociation;
    private Long idBeneficiaire;
    private List<LigneAideRequest> lignes;
}
