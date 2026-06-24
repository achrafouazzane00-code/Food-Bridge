package ma.emsi.PIGCA.produit.controller;

import ma.emsi.PIGCA.produit.dto.ProduitRequest;
import ma.emsi.PIGCA.produit.dto.ProduitResponse;
import ma.emsi.PIGCA.produit.service.ProduitService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/produit_stock")
public class ProduitRestController {

    private final ProduitService produitService;

    public ProduitRestController(ProduitService produitService) {
        this.produitService = produitService;
    }


    @PreAuthorize("hasRole('ASSOCIATION')")
    @PostMapping
    public ProduitResponse creerProduit(@RequestBody ProduitRequest produitRequest) throws Exception {
        return produitService.creerProduit(produitRequest);
    }
}
