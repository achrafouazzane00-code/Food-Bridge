package ma.emsi.PIGCA.beneficiaire.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;
import ma.emsi.PIGCA.common.enums.SituationSociale;
import ma.emsi.PIGCA.common.enums.StatutValidationBeneficiaire;
import ma.emsi.PIGCA.common.enums.TypeBeneficiaire;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;

import java.util.List;

@Entity
@Table(name = "beneficiaire")
@Getter
@Setter
@NoArgsConstructor
@DiscriminatorValue("BENEFICIAIRE")
public class BeneficiaireEntity extends UtilisateurEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeBeneficiaire typeBeneficiaire;

    private Integer nombrePersonnes;

    private String nomOrganisation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SituationSociale situationSociale;

    private String descriptionBesoins;

    @Column(nullable = true)
    private String photoProfile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutValidationBeneficiaire statutValidation = StatutValidationBeneficiaire.EN_ATTENTE;

    @OneToMany(mappedBy = "beneficiaire")
    private List<AideAlimentaireEntity> aides;
}
