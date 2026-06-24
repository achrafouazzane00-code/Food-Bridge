package ma.emsi.PIGCA.stockAlimentaire.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.produit.dto.ProduitResponse;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class StockAlimentaireResponse {
    private Long  idStockAlimentaire;
    private LocalDate dateCreation;
    private List<ProduitResponse> produitsStock;
    private Long idAssociation;
    private LocalDateTime dateDerniereMiseAJour;
}
