package ma.emsi.PIGCA.stockAlimentaire.controller;

import ma.emsi.PIGCA.stockAlimentaire.dto.StockAlimentaireRequest;
import ma.emsi.PIGCA.stockAlimentaire.dto.StockAlimentaireResponse;
import ma.emsi.PIGCA.stockAlimentaire.service.StockAlimentaireService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stock")
public class StockAlimentaireRestController {

    private final StockAlimentaireService stockAlimentaireService;

    public StockAlimentaireRestController(StockAlimentaireService stockAlimentaireService) {
        this.stockAlimentaireService = stockAlimentaireService;
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PostMapping
    public StockAlimentaireResponse creerStock(@RequestBody StockAlimentaireRequest stockAlimentaireRequest) throws Exception {
        return stockAlimentaireService.creerStockAlimentaire(stockAlimentaireRequest);
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PostMapping("/collecte/{idCollecte}/entrer")
    public StockAlimentaireResponse entrerCollecteEnStock(@PathVariable Long idCollecte, Authentication authentication) throws Exception {
        return stockAlimentaireService.entrerCollecteEnStock(idCollecte, authentication.getName());
    }
}
