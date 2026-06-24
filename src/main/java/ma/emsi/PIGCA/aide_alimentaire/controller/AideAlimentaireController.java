package ma.emsi.PIGCA.aide_alimentaire.controller;

import ma.emsi.PIGCA.aide_alimentaire.dto.AideAlimentaireRequest;
import ma.emsi.PIGCA.aide_alimentaire.dto.AideAlimentaireResponse;
import ma.emsi.PIGCA.aide_alimentaire.service.AideAlimentaireService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/aides")
public class AideAlimentaireController {

    private final AideAlimentaireService aideAlimentaireService;

    public AideAlimentaireController(AideAlimentaireService aideAlimentaireService) {
        this.aideAlimentaireService = aideAlimentaireService;
    }

    @PostMapping("/creer")
    @PreAuthorize("hasRole('ASSOCIATION')")
    public ResponseEntity<?> creerAide(@RequestBody AideAlimentaireRequest request) {
        try {
            return ResponseEntity.ok(aideAlimentaireService.creerAideAlimentaire(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}/distribuer")
    @PreAuthorize("hasRole('ASSOCIATION')")
    public ResponseEntity<AideAlimentaireResponse> distribuerAide(@PathVariable Long id) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.distribuerAide(id));
    }

    @PutMapping("/{id}/livree")
    @PreAuthorize("hasRole('ASSOCIATION') or hasRole('LIVREUR')")
    public ResponseEntity<AideAlimentaireResponse> confirmerLivraisonAide(@PathVariable Long id) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.confirmerLivraisonAide(id));
    }

    @PutMapping("/{id}/demarrer")
    @PreAuthorize("hasRole('LIVREUR')")
    public ResponseEntity<AideAlimentaireResponse> demarrerLivraisonAide(@PathVariable Long id, Authentication authentication) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.demarrerLivraisonAide(id, authentication.getName()));
    }

    @PutMapping("/{id}/finaliser")
    @PreAuthorize("hasRole('LIVREUR')")
    public ResponseEntity<AideAlimentaireResponse> finaliserLivraisonAide(@PathVariable Long id, Authentication authentication) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.confirmerLivraisonAideParLivreur(id, authentication.getName()));
    }

    @GetMapping("/mes-aides/{idBeneficiaire}")
    @PreAuthorize("hasRole('BENEFICIAIRE') or hasRole('ASSOCIATION') or hasRole('ADMINISTRATEUR')")
    public ResponseEntity<List<AideAlimentaireResponse>> getMesAides(@PathVariable Long idBeneficiaire) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.getAidesBeneficiaire(idBeneficiaire));
    }

    @GetMapping("/association")
    @PreAuthorize("hasRole('ASSOCIATION')")
    public ResponseEntity<List<AideAlimentaireResponse>> getAidesAssociation(Authentication authentication) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.getAidesAssociation(authentication.getName()));
    }

    @GetMapping("/disponibles-livreur")
    @PreAuthorize("hasRole('LIVREUR')")
    public ResponseEntity<List<AideAlimentaireResponse>> getAidesDisponiblesLivreur() {
        return ResponseEntity.ok(aideAlimentaireService.getAidesDisponiblesLivreur());
    }

    @PutMapping("/{id}/recu")
    @PreAuthorize("hasRole('BENEFICIAIRE')")
    public ResponseEntity<AideAlimentaireResponse> declarerAideRecue(@PathVariable Long id, Authentication authentication) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.declarerAideRecue(id, authentication.getName()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('BENEFICIAIRE') or hasRole('ASSOCIATION') or hasRole('LIVREUR') or hasRole('ADMINISTRATEUR')")
    public ResponseEntity<AideAlimentaireResponse> getAide(@PathVariable Long id) throws Exception {
        return ResponseEntity.ok(aideAlimentaireService.getAide(id));
    }
}
