package ma.emsi.PIGCA.collecte.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

//Request DTO
//→ données ENVOYÉES par le client vers le backend
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CollecteRequest {
    private Long idAssociation;
    private Long idDon;
    private Double quantitePrevue;
    private String notes;
    private Integer pointsCollecte;
}
