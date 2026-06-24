package ma.emsi.PIGCA.don.entity;

import jakarta.persistence.*;
import lombok.*;
import ma.emsi.PIGCA.administrateur.entity.AdministrateurEntity;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.StatutValidationSanitaire;
import ma.emsi.PIGCA.common.enums.TypeAlimentDon;
import ma.emsi.PIGCA.common.enums.UniteDon;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;

import java.time.LocalDate;

@Entity
@Table(name="don")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class DonEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDon;

    @ManyToOne
    @JoinColumn(name="donateur_id", nullable = false)
    private DonateurEntity donateur;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TypeAlimentDon typeAliment;

    @Column(nullable = false)
    private Double quantite;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private UniteDon unite;

    @Column(nullable = false)
    private LocalDate datePublication;

    @Column(nullable = false)
    private LocalDate datePeremption;

    @Column(nullable = false)
    private String localisation;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private StatutDon statut;

    private String description;

    private String etatAliment;

    @Column(nullable = false)
    private String urlPhoto1;

    private String urlPhoto2;

    private String urlPhoto3;

    private LocalDate dateValidationAdmin;

    @ManyToOne
    @JoinColumn(name= "administrateur_id")
    private AdministrateurEntity administrateurValideur=null;

    private String notes;

    private String motifRefus;

    @ManyToOne
    @JoinColumn(name ="association_id")
    private AssociationEntity associationAdoptante;

    @OneToOne(mappedBy = "don")
    private CollecteEntity  collecte;

    private String nomDrSanitaire;

    @Enumerated(EnumType.STRING)
    private StatutValidationSanitaire validationSanitaire;

    private String noteSanitaire;

    private String commentaireSanitaire;
}
