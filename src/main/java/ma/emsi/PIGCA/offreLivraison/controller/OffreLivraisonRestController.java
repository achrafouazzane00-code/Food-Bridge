package ma.emsi.PIGCA.offreLivraison.controller;

import ma.emsi.PIGCA.offreLivraison.dto.OffreLivraisonRequest;
import ma.emsi.PIGCA.offreLivraison.dto.OffreLivraisonResponse;
import ma.emsi.PIGCA.offreLivraison.service.OffreLivraisonService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class OffreLivraisonRestController {

    private OffreLivraisonService offreLivraisonService;

    public OffreLivraisonRestController(OffreLivraisonService offreLivraisonService) {
        this.offreLivraisonService = offreLivraisonService;
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PostMapping("/api/offre_livraison")
    public ResponseEntity<OffreLivraisonResponse> creerOffreLivraison(@RequestBody OffreLivraisonRequest offreLivraisonRequest) throws Exception {
        OffreLivraisonResponse response = offreLivraisonService.ajouterOffreLivraison(offreLivraisonRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("hasRole('LIVREUR')")
    @PostMapping("/api/offre-livraison")
    public ResponseEntity<OffreLivraisonResponse> proposerOffreLivraison(@RequestBody OffreLivraisonRequest offreLivraisonRequest, Authentication authentication) throws Exception {
        OffreLivraisonResponse response = offreLivraisonService.ajouterOffreLivraisonDepuisLivreur(offreLivraisonRequest, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("hasRole('LIVREUR')")
    @GetMapping("/api/offre-livraison/mes-offres")
    public ResponseEntity<List<OffreLivraisonResponse>> getMesOffres(Authentication authentication) throws Exception {
        return ResponseEntity.ok(offreLivraisonService.getOffresLivreur(authentication.getName()));
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PutMapping("/api/offre-livraison/{idOffreLivraison}/accepter")
    public ResponseEntity<OffreLivraisonResponse> accepterOffre(@PathVariable Long idOffreLivraison, Authentication authentication) throws Exception {
        return ResponseEntity.ok(offreLivraisonService.accepterOffreParAssociationConnectee(idOffreLivraison, authentication.getName()));
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PutMapping("/api/offre_livraison/{offreLivraison}/valider_offre/{idAssociation}")
    public OffreLivraisonResponse validerOffreLivraison(@PathVariable Long offreLivraison, @PathVariable Long idAssociation) throws Exception {
        OffreLivraisonResponse response = offreLivraisonService.validerOffreLivraison(offreLivraison,idAssociation);
        return ResponseEntity.status(HttpStatus.CREATED).body(response).getBody();
    }
}
