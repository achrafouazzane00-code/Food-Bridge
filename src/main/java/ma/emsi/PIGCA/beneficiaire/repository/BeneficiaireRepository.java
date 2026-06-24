package ma.emsi.PIGCA.beneficiaire.repository;

import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BeneficiaireRepository extends JpaRepository<BeneficiaireEntity, Long> {
    Optional<BeneficiaireEntity> findByEmail(String email);
}
