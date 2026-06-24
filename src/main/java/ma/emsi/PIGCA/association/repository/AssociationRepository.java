package ma.emsi.PIGCA.association.repository;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.common.enums.StatutUtilisateur;
import ma.emsi.PIGCA.common.enums.StatutValidationAssociation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface AssociationRepository extends JpaRepository<AssociationEntity, Long> {

    @Query("SELECT a FROM AssociationEntity a LEFT JOIN a.donsAdoptes d GROUP BY a ORDER BY COUNT(d) DESC")
    List<AssociationEntity> findTop7ByDonsAdoptes(Pageable pageable);

    List<AssociationEntity> findByStatutValidation(StatutValidationAssociation statutValidation);

    List<AssociationEntity> findByStatut(StatutUtilisateur statut);
}
