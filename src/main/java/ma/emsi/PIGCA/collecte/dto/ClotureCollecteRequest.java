package ma.emsi.PIGCA.collecte.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class ClotureCollecteRequest {

    private String notes;
    private Double quantiteReelle;
    private Integer tauxReussite;
}
