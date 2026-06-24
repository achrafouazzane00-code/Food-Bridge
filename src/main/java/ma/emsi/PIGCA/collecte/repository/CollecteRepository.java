package ma.emsi.PIGCA.collecte.repository;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.common.enums.StatutCollecte;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CollecteRepository extends JpaRepository<CollecteEntity, Long> {
    List<CollecteEntity> findByAssociationOrderByDateDebutDesc(AssociationEntity association);
    List<CollecteEntity> findByLivreurOrderByDateDebutDesc(LivreurEntity livreur);
    List<CollecteEntity> findByStatutCollecteOrderByDateDebutDesc(StatutCollecte statutCollecte);
}
