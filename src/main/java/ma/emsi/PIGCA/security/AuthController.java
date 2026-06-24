package ma.emsi.PIGCA.security;

import io.jsonwebtoken.JwtBuilder;
import ma.emsi.PIGCA.common.enums.StatutUtilisateur;
import ma.emsi.PIGCA.common.exceptions.ApiError;
import ma.emsi.PIGCA.security.dto.LoginRequest;
import ma.emsi.PIGCA.security.dto.LoginResponse;
import ma.emsi.PIGCA.security.service.CustomUserService;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final CustomUserService customUserService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtService jwtService,
                          CustomUserService customUserService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.customUserService = customUserService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        UtilisateurEntity utilisateur = (UtilisateurEntity) customUserService.loadUserByUsername(request.getEmail());

        if (utilisateur.getStatut() == StatutUtilisateur.en_attente_validation) {
            return ResponseEntity.status(403).body(new ApiError(403, "Votre compte est en cours de vérification par un administrateur.", LocalDateTime.now().toString()));
        }

        if (utilisateur.getStatut() == StatutUtilisateur.Refuse) {
            return ResponseEntity.status(403).body(new ApiError(403, "Votre demande d'inscription a été refusée. Un email vous a été envoyé.", LocalDateTime.now().toString()));
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getMotDePasse())
        );

        String token = jwtService.generateToken(utilisateur);
        return ResponseEntity.ok(new LoginResponse(token));
    }
}