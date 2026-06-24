package ma.emsi.PIGCA.association.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.aide_alimentaire.dto.AideAlimentaireResponse;
import ma.emsi.PIGCA.collecte.dto.CollecteResponse;
import ma.emsi.PIGCA.beneficiaire.dto.BeneficiaireResponse;
import ma.emsi.PIGCA.don.dto.DonResponse;
import ma.emsi.PIGCA.offreLivraison.dto.OffreLivraisonResponse;
import ma.emsi.PIGCA.stockAlimentaire.dto.StockAlimentaireResponse;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AssociationDashboardResponse {
    private AssociationMeResponse association;
    private List<DonResponse> donsValides;
    private List<DonResponse> donsAdoptes;
    private List<CollecteResponse> collectes;
    private List<AideAlimentaireResponse> aidesAlimentaires;
    private List<BeneficiaireResponse> beneficiaires;
    private List<OffreLivraisonResponse> offresLivraison;
    private StockAlimentaireResponse stockAlimentaire;
    private Long totalDonsValides;
    private Long totalDonsAdoptes;
    private Long totalCollectes;
    private Long totalCollectesEnCours;
    private Long totalCollectesTerminees;
    private Long totalOffresEnAttente;
    private Long totalOffresAcceptees;
    private Long totalStockProduits;
}
