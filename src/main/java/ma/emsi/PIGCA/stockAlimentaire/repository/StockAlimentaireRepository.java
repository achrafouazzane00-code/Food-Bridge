package ma.emsi.PIGCA.stockAlimentaire.repository;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;
import org.hibernate.engine.profile.Association;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockAlimentaireRepository extends JpaRepository<StockAlimentaireEntity, Long> {

    public StockAlimentaireEntity findByAssociation(AssociationEntity association);
}
