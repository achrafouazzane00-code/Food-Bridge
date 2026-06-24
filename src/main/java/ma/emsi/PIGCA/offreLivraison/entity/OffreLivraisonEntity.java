package ma.emsi.PIGCA.offreLivraison.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.common.enums.StatutOffreLivraison;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;

import java.time.LocalDateTime;

@Entity
@Table(name="offre_livraison")
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
public class OffreLivraisonEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idOffreLivraison;

    @Column(nullable=false)
    private Double prixLivraison;

    @Column(nullable=false)
    private LocalDateTime dateOffreLivraison;

    @Column(nullable=false)
    private String message;

    private Integer dureeEstimee;

    private LocalDateTime disponibilite;

    @Column(length = 1000)
    private String commentaire;

    @Enumerated(EnumType.STRING)
    @Column(nullable=false)
    private StatutOffreLivraison statutOffreLivraison;

    @ManyToOne()
    @JoinColumn(name="collecte_id")
    private CollecteEntity collecte;

    @ManyToOne()
    @JoinColumn(name="aide_id")
    private AideAlimentaireEntity aideAlimentaire;

    @ManyToOne()
    @JoinColumn(name="livreur_id",nullable=false)
    private LivreurEntity livreur;
}
