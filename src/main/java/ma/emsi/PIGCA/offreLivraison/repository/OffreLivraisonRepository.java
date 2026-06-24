package ma.emsi.PIGCA.offreLivraison.repository;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.aide_alimentaire.entity.AideAlimentaireEntity;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.offreLivraison.entity.OffreLivraisonEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OffreLivraisonRepository extends JpaRepository<OffreLivraisonEntity,Long> {

    public List<OffreLivraisonEntity> findByCollecte(CollecteEntity collecte);
    List<OffreLivraisonEntity> findByAideAlimentaire(AideAlimentaireEntity aideAlimentaire);
    List<OffreLivraisonEntity> findByCollecte_AssociationOrderByDateOffreLivraisonDesc(AssociationEntity association);
    List<OffreLivraisonEntity> findByAideAlimentaire_AssociationOrderByDateOffreLivraisonDesc(AssociationEntity association);
    List<OffreLivraisonEntity> findByLivreurOrderByDateOffreLivraisonDesc(LivreurEntity livreur);
    boolean existsByCollecteAndLivreur(CollecteEntity collecte, LivreurEntity livreur);
    boolean existsByAideAlimentaireAndLivreur(AideAlimentaireEntity aideAlimentaire, LivreurEntity livreur);
}
