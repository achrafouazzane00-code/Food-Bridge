package ma.emsi.PIGCA.administrateur.entity;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.common.enums.NiveauAccesAdmin;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name="Administrateur")
@DiscriminatorValue("ADMINISTRATEUR")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class AdministrateurEntity extends UtilisateurEntity {

    @Column(nullable=false)
    @Enumerated(EnumType.STRING)
    private NiveauAccesAdmin niveauAcces;

    private LocalDateTime derniereConnexion;

    private Integer actionsEffectuees;

    private String autorisationsSpeciales;

    @OneToMany(mappedBy = "administrateurValideur")
    private List<DonEntity> donSupervises;

    @Column(nullable = true)
    private String photoProfile;
}
