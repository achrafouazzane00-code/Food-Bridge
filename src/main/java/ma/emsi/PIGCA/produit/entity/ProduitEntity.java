package ma.emsi.PIGCA.produit.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.common.enums.UniteDon;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;

import java.time.LocalDateTime;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Table(name="produit_stock")
@DiscriminatorValue("ASSOCIATION")
@Getter
@Setter
public class ProduitEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idProduit;

    @Column(nullable = false)
    private String nomProduit;

    @Column(nullable = false)
    private UniteDon uniteProduit;

    @Column (nullable = false)
    private LocalDateTime dateCreationProduit;

    @Column(nullable = false)
    private Double quantiteProduit;

    @ManyToOne()
    @JoinColumn(name ="stock_alimentaire" , nullable = false)
    private StockAlimentaireEntity stockAlimentaire;

}
