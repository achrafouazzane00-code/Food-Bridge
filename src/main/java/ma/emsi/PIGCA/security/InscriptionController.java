package ma.emsi.PIGCA.security;

import lombok.RequiredArgsConstructor;
import ma.emsi.PIGCA.security.dto.InscriptionRequest;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.security.service.InscriptionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/utilisateur")
@RequiredArgsConstructor
public class InscriptionController {

    private final InscriptionService inscriptionService;

    @PostMapping("/inscription")
    public ResponseEntity<?> inscrire(@RequestBody InscriptionRequest request) {
        UtilisateurEntity utilisateur = inscriptionService.inscrire(request);
        return ResponseEntity.ok().body("Inscription réussie. Statut : " + utilisateur.getStatut());
    }
}