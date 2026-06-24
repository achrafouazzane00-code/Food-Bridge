package ma.emsi.PIGCA.offreLivraison.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.common.enums.StatutOffreLivraison;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class OffreLivraisonResponse {
    private Long idOffreLivraison;
    private Double prixLivraison;
    private Integer dureeEstimee;
    private LocalDateTime disponibilite;
    private String commentaire;
    private LocalDateTime dateOffreLivraison;
    private String message;
    private StatutOffreLivraison statutOffreLivraison;
    private Long collecte;
    private Long aide;
    private Long livreur;
    private String nomLivreur;
    private String emailLivreur;
    private String statutCollecte;
    private String statutAide;
    private String typeAliment;
    private Double quantitePrevue;
    private String unite;
    private String localisation;
}
