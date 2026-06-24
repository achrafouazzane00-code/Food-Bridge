package ma.emsi.PIGCA.aide_alimentaire.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import ma.emsi.PIGCA.common.enums.StatutAideAlimentaire;
import ma.emsi.PIGCA.ligne_aide.entity.LigneAideEntity;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "aide_alimentaire")
@Data
@NoArgsConstructor
public class AideAlimentaireEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idAide;

    @Column(nullable = false)
    private LocalDateTime dateCreation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutAideAlimentaire statut;

    @ManyToOne
    @JoinColumn(name = "association_id", nullable = false)
    private AssociationEntity association;

    @ManyToOne
    @JoinColumn(name = "beneficiaire_id", nullable = false)
    private BeneficiaireEntity beneficiaire;

    @OneToMany(mappedBy = "aideAlimentaire", cascade = CascadeType.ALL)
    private List<LigneAideEntity> lignes;

    @ManyToOne
    @JoinColumn(name = "livreur_id")
    private LivreurEntity livreur;
}
