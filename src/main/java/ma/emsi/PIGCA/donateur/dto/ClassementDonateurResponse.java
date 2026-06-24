package ma.emsi.PIGCA.donateur.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ClassementDonateurResponse {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String photoProfile;
    private Double scoreReputation;
    private String niveau;
}