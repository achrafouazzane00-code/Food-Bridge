package ma.emsi.PIGCA.stockAlimentaire.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.produit.entity.ProduitEntity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name="stock_alimentaire")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class StockAlimentaireEntity {

    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    private Long  idStockAlimentaire;

    @Column(nullable = false)
    private LocalDate dateCreation;

    @OneToMany(mappedBy = "stockAlimentaire")
    @JsonIgnore
    private List<ProduitEntity> produitsStock;

    @OneToOne
    @JoinColumn(name="association", nullable = false, unique = true)
    private AssociationEntity association;

    @Column(nullable = false)
    private LocalDateTime dateDerniereMiseAJour;
}
