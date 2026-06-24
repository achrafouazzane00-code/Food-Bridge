package ma.emsi.PIGCA.livreur.repository;

import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import ma.emsi.PIGCA.common.enums.StatutLivreur;
import java.util.List;
import java.util.Optional;

@Repository
public interface LivreurRepository extends JpaRepository<LivreurEntity,Long> {
    List<LivreurEntity> findTop7ByOrderByNombreLivraisonEffectuesDesc();
    Optional<LivreurEntity> findFirstByStatutLivreur(StatutLivreur statutLivreur);
}
