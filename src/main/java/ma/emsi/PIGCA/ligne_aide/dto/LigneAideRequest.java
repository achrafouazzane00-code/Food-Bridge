package ma.emsi.PIGCA.ligne_aide.dto;

import lombok.Data;

@Data
public class LigneAideRequest {
    private String nomProduit;
    private Double quantite;
    private String unite;
}
