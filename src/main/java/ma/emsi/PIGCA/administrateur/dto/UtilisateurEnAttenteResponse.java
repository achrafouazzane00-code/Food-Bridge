package ma.emsi.PIGCA.administrateur.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;

@Data
@AllArgsConstructor
public class UtilisateurEnAttenteResponse {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String role;
    private LocalDate dateInscription;
}
