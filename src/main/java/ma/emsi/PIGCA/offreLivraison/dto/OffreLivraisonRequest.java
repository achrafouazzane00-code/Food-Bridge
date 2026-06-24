package ma.emsi.PIGCA.offreLivraison.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class OffreLivraisonRequest {
    private Double prixLivraison;
    private Integer dureeEstimee;
    private LocalDateTime disponibilite;
    private String commentaire;
    private String message;
    private Long idCollecte;
    private Long idAide;
    private Long collecte;
    private Long livreur;
}
