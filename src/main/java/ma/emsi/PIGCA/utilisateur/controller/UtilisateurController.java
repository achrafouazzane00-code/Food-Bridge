package ma.emsi.PIGCA.utilisateur.controller;

import lombok.RequiredArgsConstructor;
import ma.emsi.PIGCA.administrateur.entity.AdministrateurEntity;
import ma.emsi.PIGCA.beneficiaire.entity.BeneficiaireEntity;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.don.repository.DonRepository;
import ma.emsi.PIGCA.donateur.dto.ClassementDonateurResponse;
import ma.emsi.PIGCA.donateur.dto.DonateurMeResponse;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;
import ma.emsi.PIGCA.donateur.repository.DonateurRepository;
import ma.emsi.PIGCA.livreur.entity.LivreurEntity;
import ma.emsi.PIGCA.security.dto.ModifierProfilRequest;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/utilisateur")
@RequiredArgsConstructor
public class UtilisateurController {

    private final UtilisateurRepository utilisateurRepository;
    private final DonRepository donRepository;
    private final DonateurRepository donateurRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getMe(Authentication authentication) {
        String email = authentication.getName();
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(email);

        if (utilisateur == null) {
            return ResponseEntity.status(404).body("Utilisateur non trouve");
        }

        if (utilisateur instanceof DonateurEntity donateur) {
            List<DonEntity> dons = donateur.getDons();
            long totalDons = dons.size();
            long donsValides = dons.stream()
                    .filter(d -> d.getStatut() == StatutDon.Valid\u00e9)
                    .count();
            long donsEnAttente = dons.stream()
                    .filter(d -> d.getStatut() == StatutDon.En_attente_de_validation)
                    .count();
            long donsDistribues = dons.stream()
                    .filter(d -> d.getStatut() == StatutDon.Livr\u00e9)
                    .count();

            DonateurMeResponse response = new DonateurMeResponse(
                    donateur.getIdUtilisateur(),
                    donateur.getNom(),
                    donateur.getPrenom(),
                    donateur.getEmail(),
                    donateur.getTelephone(),
                    donateur.getAdresse(),
                    donateur.getVille(),
                    donateur.getRole().name(),
                    donateur.getStatut().name(),
                    donateur.getDateInscription(),
                    donateur.getTypeDonateur().name(),
                    donateur.getScoreReputation(),
                    donateur.getPhotoProfile(),
                    donateur.getNombreDeDonPublies(),
                    totalDons,
                    donsValides,
                    donsEnAttente,
                    donsDistribues
            );
            return ResponseEntity.ok(response);
        }

        if (utilisateur instanceof AdministrateurEntity admin) {
            Map<String, Object> response = buildUtilisateurBaseResponse(admin);
            response.put("niveauAcces", admin.getNiveauAcces().name());
            response.put("photoProfile", admin.getPhotoProfile());
            return ResponseEntity.ok(response);
        }

        if (utilisateur instanceof LivreurEntity livreur) {
            Map<String, Object> response = buildUtilisateurBaseResponse(livreur);
            response.put("numPermis", livreur.getNumPermis());
            response.put("vehicule", livreur.getVehicule().name());
            response.put("capaciteCharge", livreur.getCapaciteCharge());
            response.put("itineraire", livreur.getItineraire());
            response.put("nombreLivraisonEffectues", livreur.getNombreLivraisonEffectues());
            response.put("tauxSuccesLivraison", livreur.getTauxSuccesLivraison());
            response.put("statutLivreur", livreur.getStatutLivreur().name());
            response.put("photoProfile", livreur.getPhotoProfile());
            return ResponseEntity.ok(response);
        }

        if (utilisateur instanceof BeneficiaireEntity beneficiaire) {
            Map<String, Object> response = buildUtilisateurBaseResponse(beneficiaire);
            response.put("typeBeneficiaire", beneficiaire.getTypeBeneficiaire().name());
            response.put("nombrePersonnes", beneficiaire.getNombrePersonnes());
            response.put("nomOrganisation", beneficiaire.getNomOrganisation());
            response.put("situationSociale", beneficiaire.getSituationSociale().name());
            response.put("descriptionBesoins", beneficiaire.getDescriptionBesoins());
            response.put("statutValidation", beneficiaire.getStatutValidation().name());
            response.put("photoProfile", beneficiaire.getPhotoProfile());
            return ResponseEntity.ok(response);
        }

        return ResponseEntity.status(403).body("Acces non autorise");
    }

    @GetMapping("/classement")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getClassement(@RequestParam(defaultValue = "7") int limit) {

        List<DonateurEntity> top = limit == 10
                ? donateurRepository.findTop10ByOrderByScoreReputationDesc()
                : donateurRepository.findTop7ByOrderByScoreReputationDesc();

        List<ClassementDonateurResponse> classement = top.stream().map(d -> {
            String niveau;
            double score = d.getScoreReputation();
            if (score >= 350) niveau = "Or";
            else if (score >= 150) niveau = "Argent";
            else if (score >= 50) niveau = "Bronze";
            else niveau = "Debutant";

            return new ClassementDonateurResponse(
                    d.getIdUtilisateur(),
                    d.getNom(),
                    d.getPrenom(),
                    d.getPhotoProfile(),
                    d.getScoreReputation(),
                    niveau
            );
        }).toList();

        return ResponseEntity.ok(classement);
    }

    @PostMapping("/upload-photo")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> uploadPhoto(
            @RequestParam("photo") MultipartFile file,
            Authentication authentication) throws IOException {

        String email = authentication.getName();
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(email);

        if (utilisateur == null) {
            return ResponseEntity.status(404).body("Utilisateur non trouve");
        }

        String uploadDir = "uploads/photos/";
        Files.createDirectories(Paths.get(uploadDir));

        String fileName = "user_" + utilisateur.getIdUtilisateur() + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(uploadDir + fileName);
        Files.write(filePath, file.getBytes());
        String photoPath = "/uploads/photos/" + fileName;

        if (utilisateur instanceof DonateurEntity donateur) {
            donateur.setPhotoProfile(photoPath);
            utilisateurRepository.save(donateur);
            return ResponseEntity.ok(Map.of("photoProfile", donateur.getPhotoProfile()));
        }
        if (utilisateur instanceof AdministrateurEntity admin) {
            admin.setPhotoProfile(photoPath);
            utilisateurRepository.save(admin);
            return ResponseEntity.ok(Map.of("photoProfile", admin.getPhotoProfile()));
        }
        if (utilisateur instanceof LivreurEntity livreur) {
            livreur.setPhotoProfile(photoPath);
            utilisateurRepository.save(livreur);
            return ResponseEntity.ok(Map.of("photoProfile", livreur.getPhotoProfile()));
        }
        if (utilisateur instanceof BeneficiaireEntity beneficiaire) {
            beneficiaire.setPhotoProfile(photoPath);
            utilisateurRepository.save(beneficiaire);
            return ResponseEntity.ok(Map.of("photoProfile", beneficiaire.getPhotoProfile()));
        }

        return ResponseEntity.status(403).body("Acces non autorise");
    }

    @PutMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> modifierProfil(
            @RequestBody ModifierProfilRequest request,
            Authentication authentication) {

        String email = authentication.getName();
        UtilisateurEntity utilisateur = utilisateurRepository.findByEmail(email);

        if (utilisateur == null) {
            return ResponseEntity.status(404).body("Utilisateur non trouve");
        }

        if (request.getNom() != null) utilisateur.setNom(request.getNom());
        if (request.getPrenom() != null) utilisateur.setPrenom(request.getPrenom());
        if (request.getTelephone() != null) utilisateur.setTelephone(request.getTelephone());
        if (request.getAdresse() != null) utilisateur.setAdresse(request.getAdresse());
        if (request.getCodePostal() != null) utilisateur.setCodePostal(request.getCodePostal());
        if (request.getVille() != null) utilisateur.setVille(request.getVille());

        if (request.getNouveauMotDePasse() != null && !request.getNouveauMotDePasse().isBlank()) {
            if (!passwordEncoder.matches(request.getAncienMotDePasse(), utilisateur.getMotDePasse())) {
                return ResponseEntity.status(400).body("Ancien mot de passe incorrect");
            }
            utilisateur.setMotDePasse(passwordEncoder.encode(request.getNouveauMotDePasse()));
        }

        utilisateurRepository.save(utilisateur);
        return ResponseEntity.ok("Profil mis a jour avec succes");
    }

    private Map<String, Object> buildUtilisateurBaseResponse(UtilisateurEntity utilisateur) {
        Map<String, Object> response = new HashMap<>();
        response.put("idUtilisateur", utilisateur.getIdUtilisateur());
        response.put("nom", utilisateur.getNom());
        response.put("prenom", utilisateur.getPrenom());
        response.put("email", utilisateur.getEmail());
        response.put("telephone", utilisateur.getTelephone());
        response.put("adresse", utilisateur.getAdresse());
        response.put("codePostal", utilisateur.getCodePostal());
        response.put("ville", utilisateur.getVille());
        response.put("role", utilisateur.getRole().name());
        response.put("statut", utilisateur.getStatut().name());
        response.put("dateInscription", utilisateur.getDateInscription());
        return response;
    }
}
