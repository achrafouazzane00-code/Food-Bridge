package ma.emsi.PIGCA.don.repository;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DonRepository extends JpaRepository<DonEntity, Long> {

    public List<DonEntity> findByStatut(StatutDon statut);

    List<DonEntity> findByStatutOrderByDatePeremptionAsc(StatutDon statut);
    List<DonEntity> findByDonateur(DonateurEntity donateur);
    List<DonEntity> findByAssociationAdoptanteOrderByDatePeremptionAsc(AssociationEntity association);
    long countByAssociationAdoptante(AssociationEntity association);
    long countByAssociationAdoptanteAndStatut(AssociationEntity association, StatutDon statut);
    long countByStatut(StatutDon statut);
    long count();

    @Query("SELECT DAY(d.datePublication) as jour, MONTH(d.datePublication) as mois, COUNT(d) as total FROM DonEntity d WHERE YEAR(d.datePublication) = :annee AND MONTH(d.datePublication) = :mois GROUP BY DAY(d.datePublication) ORDER BY DAY(d.datePublication)")
    List<Object[]> countDonsByDay(@Param("annee") int annee, @Param("mois") int mois);




}
