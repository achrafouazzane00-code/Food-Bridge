package ma.emsi.PIGCA.beneficiaire.controller;

import ma.emsi.PIGCA.beneficiaire.dto.BeneficiaireRequest;
import ma.emsi.PIGCA.beneficiaire.service.BeneficiaireService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/beneficiaires")
public class BeneficiaireController {

    private final BeneficiaireService beneficiaireService;

    public BeneficiaireController(BeneficiaireService beneficiaireService) {
        this.beneficiaireService = beneficiaireService;
    }

    @PostMapping("/inscrire")
    public ResponseEntity<?> inscrire(@RequestBody BeneficiaireRequest request) {
        try {
            return ResponseEntity.ok(beneficiaireService.inscrireBeneficiaire(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/valider/{id}")
    public ResponseEntity<?> valider(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(beneficiaireService.validerBeneficiaire(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/liste")
    public ResponseEntity<?> lister() {
        return ResponseEntity.ok(beneficiaireService.listerBeneficiaires());
    }

    @GetMapping("/associations")
    @PreAuthorize("hasRole('BENEFICIAIRE')")
    public ResponseEntity<?> listerAssociations(Authentication authentication) {
        try {
            return ResponseEntity.ok(beneficiaireService.listerAssociationsPourBeneficiaire(authentication.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/associations/{idAssociation}/demander")
    @PreAuthorize("hasRole('BENEFICIAIRE')")
    public ResponseEntity<?> demanderAssociation(@PathVariable Long idAssociation, Authentication authentication) {
        try {
            return ResponseEntity.ok(beneficiaireService.demanderAssociation(idAssociation, authentication.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/association/{idAssociation}")
    @PreAuthorize("hasRole('ASSOCIATION')")
    public ResponseEntity<?> listerBeneficiairesAssociation(@PathVariable Long idAssociation) {
        try {
            return ResponseEntity.ok(beneficiaireService.listerBeneficiairesAssociation(idAssociation));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
