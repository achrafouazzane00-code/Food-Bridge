package ma.emsi.PIGCA.security.dto;

import lombok.Data;

@Data
public class ModifierProfilRequest {
    private String nom;
    private String prenom;
    private String telephone;
    private String adresse;
    private String codePostal;
    private String ville;
    private String ancienMotDePasse;   // requis seulement si on change le mdp
    private String nouveauMotDePasse;  // null = pas de changement
}
