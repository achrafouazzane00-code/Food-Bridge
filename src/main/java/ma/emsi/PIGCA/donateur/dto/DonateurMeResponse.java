package ma.emsi.PIGCA.donateur.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;

@Data
@AllArgsConstructor
public class DonateurMeResponse {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String adresse;
    private String ville;
    private String role;
    private String statut;
    private LocalDate dateInscription;
    // Spécifique donateur
    private String typeDonateur;
    private Double scoreReputation;
    private String photoProfile;
    private Integer nombreDeDonPublies;
    // Stats dons
    private long totalDons;
    private long donsValides;
    private long donsEnAttente;
    private long donsDistribues;
}