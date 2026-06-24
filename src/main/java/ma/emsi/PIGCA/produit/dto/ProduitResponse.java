package ma.emsi.PIGCA.produit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.common.enums.UniteDon;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProduitResponse {

    private Long idProduit;

    private String nomProduit;

    private UniteDon uniteProduit;

    private LocalDateTime dateCreationProduit;

    private Double quantiteProduit;

    private Long idStockAlimentaire;

}
