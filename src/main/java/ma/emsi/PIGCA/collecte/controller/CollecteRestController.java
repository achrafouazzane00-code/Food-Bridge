package ma.emsi.PIGCA.collecte.controller;

import ma.emsi.PIGCA.collecte.dto.ClotureCollecteRequest;
import ma.emsi.PIGCA.collecte.dto.CollecteRequest;
import ma.emsi.PIGCA.collecte.dto.CollecteResponse;
import ma.emsi.PIGCA.collecte.service.CollecteService;
import org.springframework.context.annotation.ScopeMetadata;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collecte")
public class CollecteRestController {
    private final CollecteService collecteService;

    public CollecteRestController(CollecteService collecteService) {
        this.collecteService = collecteService;
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PostMapping()
    public ResponseEntity<CollecteResponse> creerCollecte(@RequestBody CollecteRequest collecteRequest) throws Exception {
        CollecteResponse response = collecteService.creerCollecte(collecteRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PostMapping("/creer")
    public ResponseEntity<CollecteResponse> creerCollecteDepuisWorkflow(@RequestBody CollecteRequest collecteRequest) throws Exception {
        CollecteResponse response = collecteService.creerCollecte(collecteRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("hasRole('LIVREUR')")
    @PutMapping("/{idLivreur}/demarrer_collecte/{idCollecte}")
    public CollecteResponse demarrerCollecte(@PathVariable Long idLivreur, @PathVariable Long idCollecte) throws Exception {
        CollecteResponse response = collecteService.demarrerCollecte(idLivreur, idCollecte);
        return response;
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PutMapping("/{idLivreur}/cloturer_collecte/{idCollecte}")
    public CollecteResponse cloturerCollecte(@RequestBody ClotureCollecteRequest collecteRequest, @PathVariable Long idCollecte, @PathVariable Long idLivreur) throws Exception {
        CollecteResponse response = collecteService.cloturerCollecte(collecteRequest, idLivreur,idCollecte);
        return response;
    }

    @PreAuthorize("hasRole('LIVREUR') or hasRole('ASSOCIATION')")
    @PutMapping("/{idCollecte}/livrer")
    public CollecteResponse confirmerLivraisonCollecte(@PathVariable Long idCollecte) throws Exception {
        return collecteService.confirmerLivraisonCollecte(idCollecte);
    }

    @PreAuthorize("hasRole('LIVREUR') or hasRole('ADMINISTRATEUR')")
    @GetMapping("/mes-collectes/{idLivreur}")
    public ResponseEntity<List<CollecteResponse>> getMesCollectes(@PathVariable Long idLivreur) throws Exception {
        return ResponseEntity.ok(collecteService.getCollectesLivreur(idLivreur));
    }

    @PreAuthorize("hasRole('LIVREUR') or hasRole('ADMINISTRATEUR')")
    @GetMapping("/en-recherche-livreur")
    public ResponseEntity<List<CollecteResponse>> getCollectesEnRechercheLivreur() {
        return ResponseEntity.ok(collecteService.getCollectesEnRechercheLivreur());
    }



}
