package ma.emsi.PIGCA.aide_alimentaire.dto;

import lombok.Builder;
import lombok.Data;
import ma.emsi.PIGCA.common.enums.StatutAideAlimentaire;
import ma.emsi.PIGCA.ligne_aide.dto.LigneAideResponse;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class AideAlimentaireResponse {
    private Long idAide;
    private LocalDateTime dateCreation;
    private StatutAideAlimentaire statut;
    private Long idAssociation;
    private Long idBeneficiaire;
    private Long idLivreur;
    private String nomAssociation;
    private String nomBeneficiaire;
    private String adresseBeneficiaire;
    private String nomLivreur;
    private List<LigneAideResponse> lignes;
}
