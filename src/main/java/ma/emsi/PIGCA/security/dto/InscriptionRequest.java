package ma.emsi.PIGCA.security.dto;

import lombok.Data;

@Data
public class InscriptionRequest {

    // Champs communs (UtilisateurEntity)
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String adresse;
    private String codePostal;
    private String ville;
    private String motDePasse;
    private String role; // "DONATEUR", "ASSOCIATION", "LIVREUR", "BENEFICIAIRE"

    // Champs spécifiques DONATEUR
    private String typeDonateur;

    // Champs spécifiques ASSOCIATION
    private String nomAssociation;
    private String siret;

    // Champs spécifiques LIVREUR
    private String numPermis;
    private String vehicule;
    private Double capaciteCharge;

    private String typeBeneficiaire;
    private Integer nombrePersonnes;
    private String nomOrganisation;
    private String situationSociale;
    private String descriptionBesoins;
}
