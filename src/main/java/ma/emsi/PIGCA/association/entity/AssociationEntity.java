package ma.emsi.PIGCA.association.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.common.enums.StatutValidationAssociation;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;

import java.time.LocalDate;
import java.util.List;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Table(name="association")
@DiscriminatorValue("ASSOCIATION")
@Getter
@Setter
public class AssociationEntity extends UtilisateurEntity {

    @Column(nullable=false)
    private String nomAssociation;

    @OneToMany(mappedBy = "associationAdoptante")
    @JsonIgnore
    private List<DonEntity> donsAdoptes;

    @Column(nullable=false, unique=true,length=21)
    private String siret;

    private String reponsableSanitaire;

    private LocalDate dateValidation;

    private String certificatSanitaire;

    private String listeBeneficieres;//à changer par la classe beneficiaire

    private Double capaciteDeStockage;

    @Enumerated(EnumType.STRING)
    @Column(nullable=false)
    private StatutValidationAssociation statutValidation;

    @OneToOne(mappedBy = "association")
    private StockAlimentaireEntity stockAlimentaire;
}
