package ma.emsi.PIGCA.produit.service;

import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.produit.dto.ProduitRequest;
import ma.emsi.PIGCA.produit.dto.ProduitResponse;
import ma.emsi.PIGCA.produit.entity.ProduitEntity;
import ma.emsi.PIGCA.produit.repository.ProduitRepository;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;
import ma.emsi.PIGCA.stockAlimentaire.repository.StockAlimentaireRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;



@Service
public class ProduitService {
    //dependencies injection
    private final ProduitRepository produitRepository;
    private final StockAlimentaireRepository stockAlimentaireRepository;
    private final DonRepository donRepository;

    //Constructeur
    public ProduitService(ProduitRepository produitRepository, StockAlimentaireRepository stockAlimentaireRepository, DonRepository donRepository) {
        this.produitRepository = produitRepository;
        this.stockAlimentaireRepository = stockAlimentaireRepository;
        this.donRepository = donRepository;
    }

    //logique metier

    public ProduitResponse creerProduit(ProduitRequest produitStockRequest) throws Exception {

        StockAlimentaireEntity stockAlimentaireExistant = stockAlimentaireRepository.findById(produitStockRequest.getIdStockAlimentaire())
                .orElseThrow(()-> new Exception("Stock alimentaire introuvable !!!"));

        ProduitEntity produitExistant = produitRepository.findByNomProduitAndStockAlimentaire(produitStockRequest.getNomProduit(),stockAlimentaireExistant);

        if (produitExistant != null) {
            throw new Exception("Produit existe deja dans le stock !!!");
        }

        ProduitEntity nouveauProduit = new ProduitEntity();

        nouveauProduit.setStockAlimentaire(stockAlimentaireExistant);
        nouveauProduit.setNomProduit(produitStockRequest.getNomProduit());
        nouveauProduit.setUniteProduit(produitStockRequest.getUniteProduit());
        nouveauProduit.setQuantiteProduit(0.0);
        nouveauProduit.setDateCreationProduit(LocalDateTime.now());

        produitRepository.save(nouveauProduit);

        return convertToResponse(nouveauProduit);

    }

    private ProduitResponse convertToResponse(ProduitEntity produit) {
        return ProduitResponse.builder()
                .idProduit(produit.getIdProduit())
                .nomProduit(produit.getNomProduit())
                .quantiteProduit(produit.getQuantiteProduit())
                .nomProduit(produit.getNomProduit())
                .uniteProduit(produit.getUniteProduit())
                .idStockAlimentaire(produit.getStockAlimentaire().getIdStockAlimentaire())
                .dateCreationProduit(produit.getDateCreationProduit())
                .build();
    }

}
