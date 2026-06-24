package ma.emsi.PIGCA.ligne_aide.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LigneAideResponse {
    private Long idLigneAide;
    private String nomProduit;
    private Double quantite;
    private String unite;
}