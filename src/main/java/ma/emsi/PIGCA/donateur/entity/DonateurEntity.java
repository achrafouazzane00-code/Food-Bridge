package ma.emsi.PIGCA.donateur.entity;

import jakarta.persistence.*;
import lombok.*;
import ma.emsi.PIGCA.common.enums.TypeDonateur;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;

import java.util.List;

@Entity
@Table(name="Donateur")
@DiscriminatorValue("DONATEUR")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter

public class DonateurEntity extends UtilisateurEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable=false)
    private TypeDonateur typeDonateur;

    private Integer nombreDeDonPublies;

    private String typeAlimentsFournisFrequements;

    @Column(nullable=false)
    private Double scoreReputation;

    @Column(nullable = true)
    private String photoProfile;

    @OneToMany(mappedBy = "donateur" )
    private List<DonEntity> dons;
}
