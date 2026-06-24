package ma.emsi.PIGCA.stockAlimentaire.service;

import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.collecte.entity.CollecteEntity;
import ma.emsi.PIGCA.collecte.repository.CollecteRepository;
import ma.emsi.PIGCA.common.enums.StatutCollecte;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.StatutValidationAssociation;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.produit.entity.ProduitEntity;
import ma.emsi.PIGCA.produit.repository.ProduitRepository;
import ma.emsi.PIGCA.stockAlimentaire.dto.StockAlimentaireRequest;
import ma.emsi.PIGCA.stockAlimentaire.dto.StockAlimentaireResponse;
import ma.emsi.PIGCA.stockAlimentaire.entity.StockAlimentaireEntity;
import ma.emsi.PIGCA.stockAlimentaire.repository.StockAlimentaireRepository;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class StockAlimentaireService {

    private final DonRepository donRepository;
    private final StockAlimentaireRepository stockAlimentaireRepository;
    private final ProduitRepository produitRepository;
    private final AssociationRepository associationRepository;
    private final CollecteRepository collecteRepository;
    private final UtilisateurRepository utilisateurRepository;

    public StockAlimentaireService(DonRepository donRepository, StockAlimentaireRepository stockAlimentaireRepository, ProduitRepository produitRepository, AssociationRepository associationRepository, CollecteRepository collecteRepository, UtilisateurRepository utilisateurRepository) {
        this.donRepository = donRepository;
        this.stockAlimentaireRepository = stockAlimentaireRepository;
        this.produitRepository = produitRepository;
        this.associationRepository = associationRepository;
        this.collecteRepository = collecteRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    public StockAlimentaireResponse creerStockAlimentaire(StockAlimentaireRequest request) throws Exception {

        AssociationEntity associationExistante = associationRepository.findById(request.getIdAssociation())
                .orElseThrow(() -> new Exception("Association introuvable !!!"));

        if (!associationExistante.getStatutValidation().equals(StatutValidationAssociation.Validé)) {
            throw new Exception("Le statut de l'association empeche la creation du stock !!!");
        }

        StockAlimentaireEntity stockExistant = stockAlimentaireRepository.findByAssociation(associationExistante);
        if (stockExistant != null) {
            throw new Exception("L'association possede deja un stock valide !!!");
        }

        StockAlimentaireEntity nouveauStock = creerStockPourAssociation(associationExistante);

        return convertToResponse(nouveauStock);
    }

    @Transactional
    public StockAlimentaireResponse entrerCollecteEnStock(Long idCollecte, String emailAssociation) throws Exception {
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(emailAssociation);
        if (!(utilisateur instanceof AssociationEntity association)) {
            throw new Exception("Association connectee introuvable !");
        }

        CollecteEntity collecte = collecteRepository.findById(idCollecte)
                .orElseThrow(() -> new Exception("Collecte introuvable !"));

        if (!collecte.getAssociation().getIdUtilisateur().equals(association.getIdUtilisateur())) {
            throw new Exception("Cette collecte n'appartient pas a votre association !");
        }

        if (!collecte.getStatutCollecte().equals(StatutCollecte.Complétée)) {
            throw new Exception("La collecte doit etre livree avant l'entree en stock !");
        }

        DonEntity don = collecte.getDon();
        if (don.getStatut().equals(StatutDon.Livré)) {
            throw new Exception("Ce don est deja integre au stock !");
        }

        entrerDonEnStock(don);
        return convertToResponse(stockAlimentaireRepository.findByAssociation(association));
    }

    @Transactional
    public void entrerDonEnStock(DonEntity don) throws Exception {

        AssociationEntity association = don.getAssociationAdoptante();
        if (association == null) {
            throw new Exception("Aucune association adoptante pour ce don !");
        }

        StockAlimentaireEntity stock = stockAlimentaireRepository.findByAssociation(association);
        if (stock == null) {
            stock = creerStockPourAssociation(association);
        }

        String nomProduit = don.getTypeAliment().name();
        Double quantite = don.getQuantite();
        if (quantite == null || quantite <= 0) {
            throw new Exception("Quantite du don invalide pour l'entree en stock !");
        }

        ProduitEntity produitExistant = produitRepository
                .findByNomProduitAndStockAlimentaire(nomProduit, stock);

        if (produitExistant != null) {
            produitExistant.setQuantiteProduit(
                    (produitExistant.getQuantiteProduit() == null ? 0.0 : produitExistant.getQuantiteProduit()) + quantite
            );
            produitRepository.save(produitExistant);
        } else {
            ProduitEntity nouveauProduit = new ProduitEntity();
            nouveauProduit.setNomProduit(nomProduit);
            nouveauProduit.setUniteProduit(don.getUnite());
            nouveauProduit.setQuantiteProduit(quantite);
            nouveauProduit.setDateCreationProduit(LocalDateTime.now());
            nouveauProduit.setStockAlimentaire(stock);
            produitRepository.save(nouveauProduit);
        }

        stock.setDateDerniereMiseAJour(LocalDateTime.now());
        stockAlimentaireRepository.save(stock);
        don.setStatut(StatutDon.Livré);
        donRepository.save(don);
    }

    private StockAlimentaireEntity creerStockPourAssociation(AssociationEntity association) {
        StockAlimentaireEntity nouveauStock = new StockAlimentaireEntity();
        nouveauStock.setDateCreation(LocalDate.now());
        nouveauStock.setAssociation(association);
        nouveauStock.setDateDerniereMiseAJour(LocalDateTime.now());
        nouveauStock.setProduitsStock(null);
        return stockAlimentaireRepository.save(nouveauStock);
    }

    private StockAlimentaireResponse convertToResponse(StockAlimentaireEntity stock) {
        return StockAlimentaireResponse.builder()
                .idStockAlimentaire(stock.getIdStockAlimentaire())
                .dateCreation(stock.getDateCreation())
                .idAssociation(stock.getAssociation().getIdUtilisateur())
                .dateDerniereMiseAJour(stock.getDateDerniereMiseAJour())
                .build();
    }
}
