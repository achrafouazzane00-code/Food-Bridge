package ma.emsi.PIGCA.aide_alimentaire.repository;

import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import ma.emsi.PIGCA.common.enums.StatutAideAlimentaire;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AideAlimentaireRepository extends JpaRepository<AideAlimentaireEntity, Long> {
    List<AideAlimentaireEntity> findByBeneficiaireOrderByDateCreationDesc(BeneficiaireEntity beneficiaire);
    List<AideAlimentaireEntity> findByAssociationOrderByDateCreationDesc(AssociationEntity association);
    List<AideAlimentaireEntity> findByStatutAndLivreurIsNullOrderByDateCreationDesc(StatutAideAlimentaire statut);
}
