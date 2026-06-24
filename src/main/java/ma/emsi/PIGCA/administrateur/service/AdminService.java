package ma.emsi.PIGCA.administrateur.service;

import lombok.RequiredArgsConstructor;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.administrateur.dto.AdminStatsResponse;
import ma.emsi.PIGCA.administrateur.dto.UtilisateurEnAttenteResponse;
import ma.emsi.PIGCA.association.repository.AssociationRepository;
import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import ma.emsi.PIGCA.collecte.repository.CollecteRepository;
import ma.emsi.PIGCA.common.enums.RoleUtilisateur;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.StatutUtilisateur;
import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.livreur.repository.LivreurRepository;
import ma.emsi.PIGCA.beneficiaire.repository.BeneficiaireRepository;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.data.domain.PageRequest;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UtilisateurRepository utilisateurRepository;
    private final EmailService emailService;
    private final DonRepository donRepository;
    private final CollecteRepository collecteRepository;
    private final LivreurRepository livreurRepository;
    private final AssociationRepository associationRepository;
    private final BeneficiaireRepository beneficiaireRepository;


    public List<UtilisateurEnAttenteResponse> getUtilisateursEnAttente() {
        return utilisateurRepository.findByStatut(StatutUtilisateur.en_attente_validation)
                .stream()
                .map(u -> new UtilisateurEnAttenteResponse(
                        u.getIdUtilisateur(),
                        u.getNom(),
                        u.getPrenom(),
                        u.getEmail(),
                        u.getRole().name(),
                        u.getDateInscription()
                ))
                .toList();
    }

    public String validerUtilisateur(Long id) {
        UtilisateurEntity utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        if (!utilisateur.getStatut().equals(StatutUtilisateur.en_attente_validation)) {
            throw new RuntimeException("Cet utilisateur n'est pas en attente de validation");
        }
        utilisateur.setStatut(StatutUtilisateur.Actif);
        utilisateurRepository.save(utilisateur);
        emailService.envoyerEmailValidation(utilisateur.getEmail(), utilisateur.getPrenom());
        return "Utilisateur validé avec succès";
    }

    public String refuserUtilisateur(Long id) {
        UtilisateurEntity utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        if (!utilisateur.getStatut().equals(StatutUtilisateur.en_attente_validation)) {
            throw new RuntimeException("Cet utilisateur n'est pas en attente de validation");
        }
        utilisateur.setStatut(StatutUtilisateur.Refuse);
        utilisateurRepository.save(utilisateur);
        emailService.envoyerEmailRefus(utilisateur.getEmail(), utilisateur.getPrenom());
        return "Utilisateur refusé";
    }
    public AdminStatsResponse getStats() {
        return new AdminStatsResponse(
                donRepository.count(),
                donRepository.countByStatut(StatutDon.En_attente_de_validation),
                donRepository.countByStatut(StatutDon.Validé),
                utilisateurRepository.countByRole(RoleUtilisateur.ASSOCIATION),
                utilisateurRepository.findByStatut(StatutUtilisateur.en_attente_validation)
                        .stream().filter(u -> u.getRole() == RoleUtilisateur.ASSOCIATION).count(),
                utilisateurRepository.countByRole(RoleUtilisateur.LIVREUR),
                utilisateurRepository.findByStatut(StatutUtilisateur.en_attente_validation)
                        .stream().filter(u -> u.getRole() == RoleUtilisateur.LIVREUR).count(),
                utilisateurRepository.countByRole(RoleUtilisateur.DONATEUR)
        );
    }
    public List<Map<String, Object>> getTopLivreurs() {
        return livreurRepository.findTop7ByOrderByNombreLivraisonEffectuesDesc()
                .stream().map(l -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("idUtilisateur", l.getIdUtilisateur());
                    map.put("nom", l.getNom());
                    map.put("prenom", l.getPrenom());
                    map.put("nombreLivraisons", l.getNombreLivraisonEffectues());
                    map.put("tauxSucces", l.getTauxSuccesLivraison());
                    return map;
                }).toList();
    }

    public List<Map<String, Object>> getTopAssociations() {
        return associationRepository.findTop7ByDonsAdoptes(Pageable.ofSize(7))
                .stream().map(a -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("idUtilisateur", a.getIdUtilisateur());
                    map.put("nomAssociation", a.getNomAssociation());
                    map.put("donsAdoptes", a.getDonsAdoptes().size());
                    map.put("ville", a.getVille());
                    return map;
                }).toList();
    }
    public List<Map<String, Object>> getActiviteGlobale() {
        LocalDate today = LocalDate.now();
        LocalDate il7joursAvant = today.minusDays(6); // 7 derniers jours inclus aujourd'hui

        List<Map<String, Object>> serie = new ArrayList<>();

        for (int i = 6; i >= 0; i--) {
            LocalDate jour = today.minusDays(i);

            long donateurs = utilisateurRepository.countByRoleAndDate(RoleUtilisateur.DONATEUR, jour);
            long livreurs = utilisateurRepository.countByRoleAndDate(RoleUtilisateur.LIVREUR, jour);
            long associations = utilisateurRepository.countByRoleAndDate(RoleUtilisateur.ASSOCIATION, jour);

            Map<String, Object> point = new HashMap<>();
            point.put("m", jour.getDayOfMonth() + "/" + jour.getMonthValue());
            point.put("donateurs", donateurs);
            point.put("livreurs", livreurs);
            point.put("associations", associations);
            serie.add(point);
        }
        return serie;
    }

    public List<Map<String, Object>> getAssociations() {
        return associationRepository.findAll().stream().map(a -> {
            Map<String, Object> map = baseUtilisateurMap(a);
            map.put("nomAssociation", a.getNomAssociation());
            map.put("siret", a.getSiret());
            map.put("statutValidation", a.getStatutValidation() != null ? a.getStatutValidation().name() : null);
            map.put("dateValidation", a.getDateValidation());
            map.put("responsableSanitaire", a.getReponsableSanitaire());
            map.put("capaciteDeStockage", a.getCapaciteDeStockage());
            map.put("donsAdoptes", a.getDonsAdoptes() != null ? a.getDonsAdoptes().size() : 0);
            return map;
        }).toList();
    }

    public List<Map<String, Object>> getLivreurs() {
        return livreurRepository.findAll().stream().map(l -> {
            Map<String, Object> map = baseUtilisateurMap(l);
            map.put("numPermis", l.getNumPermis());
            map.put("vehicule", l.getVehicule() != null ? l.getVehicule().name() : null);
            map.put("capaciteCharge", l.getCapaciteCharge());
            map.put("itineraire", l.getItineraire());
            map.put("nombreLivraisonEffectues", l.getNombreLivraisonEffectues());
            map.put("tauxSuccesLivraison", l.getTauxSuccesLivraison());
            map.put("statutLivreur", l.getStatutLivreur() != null ? l.getStatutLivreur().name() : null);
            return map;
        }).toList();
    }

    public List<Map<String, Object>> getBeneficiaires() {
        return beneficiaireRepository.findAll().stream().map(b -> {
            Map<String, Object> map = baseUtilisateurMap(b);
            map.put("typeBeneficiaire", b.getTypeBeneficiaire() != null ? b.getTypeBeneficiaire().name() : null);
            map.put("nombrePersonnes", b.getNombrePersonnes());
            map.put("nomOrganisation", b.getNomOrganisation());
            map.put("situationSociale", b.getSituationSociale() != null ? b.getSituationSociale().name() : null);
            map.put("descriptionBesoins", b.getDescriptionBesoins());
            map.put("statutValidation", b.getStatutValidation() != null ? b.getStatutValidation().name() : null);
            return map;
        }).toList();
    }

    private Map<String, Object> baseUtilisateurMap(UtilisateurEntity u) {
        Map<String, Object> map = new HashMap<>();
        map.put("idUtilisateur", u.getIdUtilisateur());
        map.put("nom", u.getNom());
        map.put("prenom", u.getPrenom());
        map.put("email", u.getEmail());
        map.put("telephone", u.getTelephone());
        map.put("adresse", u.getAdresse());
        map.put("codePostal", u.getCodePostal());
        map.put("ville", u.getVille());
        map.put("dateInscription", u.getDateInscription());
        map.put("statut", u.getStatut() != null ? u.getStatut().name() : null);
        map.put("role", u.getRole() != null ? u.getRole().name() : null);
        return map;
    }
}
