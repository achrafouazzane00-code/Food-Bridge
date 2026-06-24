package ma.emsi.PIGCA.livreur.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.common.enums.StatutLivreur;
import ma.emsi.PIGCA.common.enums.TypeVehicule;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.offreLivraison.entity.OffreLivraisonEntity;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;

import java.util.List;

@Entity
@Table(name="livreur")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class LivreurEntity extends UtilisateurEntity {

    @Column(unique = true, nullable = false)
    private String numPermis;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TypeVehicule vehicule;

    @Column(nullable = false)
    private Double capaciteCharge;

    private String itineraire;//doit etre de type itineraire amis apres creation entity

    private Integer nombreLivraisonEffectues;

    private Double tauxSuccesLivraison;

    @Column(nullable = true)
    private String photoProfile;

    @OneToMany(mappedBy = "livreur")
    @JsonIgnore
    private List<CollecteEntity> collectes;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private StatutLivreur statutLivreur;

    @OneToMany(mappedBy = "livreur")
    @JsonIgnore
    private List<OffreLivraisonEntity>  offreLivraisons;


}
