package ma.emsi.PIGCA.produit.repository;

import ma.emsi.PIGCA.produit.entity.ProduitEntity;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProduitRepository extends JpaRepository<ProduitEntity, Long> {

    public ProduitEntity findByNomProduitAndStockAlimentaire(String nomProduit, StockAlimentaireEntity stockAlimentaire);
}
