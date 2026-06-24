package ma.emsi.PIGCA.donateur.repository;

import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DonateurRepository extends JpaRepository<DonateurEntity, Long> {

    List<DonateurEntity> findTop7ByOrderByScoreReputationDesc();
    List<DonateurEntity> findTop10ByOrderByScoreReputationDesc();
}
