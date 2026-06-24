package ma.emsi.PIGCA.stockAlimentaire.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
//Request DTO
//→ données ENVOYÉES par le client vers le backend
public class StockAlimentaireRequest {

    private Long idAssociation;

}
