package ma.emsi.PIGCA.produit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.common.enums.UniteDon;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProduitRequest {

    private String nomProduit;
    private UniteDon uniteProduit;
    private Long idStockAlimentaire;

}
