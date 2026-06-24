package ma.emsi.PIGCA.collecte.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.common.enums.StatutCollecte;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.offreLivraison.entity.OffreLivraisonEntity;
import org.hibernate.boot.internal.CollectionClassification;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name="collecte")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class CollecteEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idCollecte;

    @ManyToOne
    @JoinColumn(name="association_id", nullable = false)
    private AssociationEntity association;

    @Column(nullable = false)
    private LocalDateTime dateDebut;

    private LocalDateTime dateFin;

    @OneToOne
    @JoinColumn(name="don_id", nullable = false, unique = true)
    private DonEntity don;

    @ManyToOne
    @JoinColumn(name="livreur_id")
    private LivreurEntity livreur;

    @Enumerated(EnumType.STRING)
    private StatutCollecte statutCollecte;

    @Column(nullable = false)
    private Double quantitePrevue;

    private Double quantiteReelle;

    private Integer tauxReussite;

    @Column(nullable = false)
    private Integer pointsCollecte;

    private String notes;

    @OneToMany(mappedBy = "collecte")
    @JsonIgnore
    private List<OffreLivraisonEntity> offreLivraisons;
}
