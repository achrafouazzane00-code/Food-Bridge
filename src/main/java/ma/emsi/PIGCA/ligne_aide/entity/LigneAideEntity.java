package ma.emsi.PIGCA.ligne_aide.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;

@Entity
@Table(name = "ligne_aide")
@Data
@NoArgsConstructor
public class LigneAideEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idLigneAide;

    @Column(nullable = false)
    private String nomProduit;

    @Column(nullable = false)
    private Double quantite;

    @Column(nullable = false)
    private String unite;

    @ManyToOne
    @JoinColumn(name = "aide_alimentaire_id", nullable = false)
    private AideAlimentaireEntity aideAlimentaire;
}
