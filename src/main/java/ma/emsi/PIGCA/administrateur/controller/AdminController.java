package ma.emsi.PIGCA.administrateur.controller;

import lombok.RequiredArgsConstructor;
import ma.emsi.PIGCA.administrateur.dto.AdminStatsResponse;
import ma.emsi.PIGCA.administrateur.dto.UtilisateurEnAttenteResponse;
import ma.emsi.PIGCA.administrateur.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/utilisateurs/en-attente")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<List<UtilisateurEnAttenteResponse>> getUtilisateursEnAttente() {
        return ResponseEntity.ok(adminService.getUtilisateursEnAttente());
    }

    @PutMapping("/utilisateurs/{id}/valider")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<String> validerUtilisateur(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.validerUtilisateur(id));
    }



    @PutMapping("/utilisateurs/{id}/refuser")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<String> refuserUtilisateur(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.refuserUtilisateur(id));
    }
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<AdminStatsResponse> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/top-livreurs")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> getTopLivreurs() {
        return ResponseEntity.ok(adminService.getTopLivreurs());
    }

    @GetMapping("/top-associations")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> getTopAssociations() {
        return ResponseEntity.ok(adminService.getTopAssociations());
    }
    @GetMapping("/activite-globale")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> getActiviteGlobale() {
        return ResponseEntity.ok(adminService.getActiviteGlobale());
    }

    @GetMapping("/associations")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> getAssociations() {
        return ResponseEntity.ok(adminService.getAssociations());
    }

    @GetMapping("/livreurs")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> getLivreurs() {
        return ResponseEntity.ok(adminService.getLivreurs());
    }

    @GetMapping("/beneficiaires")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> getBeneficiaires() {
        return ResponseEntity.ok(adminService.getBeneficiaires());
    }
}
