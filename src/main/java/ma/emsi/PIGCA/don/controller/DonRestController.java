package ma.emsi.PIGCA.don.controller;

import ma.emsi.PIGCA.don.dto.*;
import ma.emsi.PIGCA.don.entity.DonEntity;
import ma.emsi.PIGCA.don.service.DonService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/don")

public class DonRestController {

    private final DonService donService;
    public DonRestController(DonService donService) {
        this.donService = donService;
    }

    @PreAuthorize("hasRole('DONATEUR')")
    @PostMapping
    public DonResponse addDon(@RequestBody DonRequest donRequest, Authentication authentication) throws Exception {
        String email = authentication.getName();
        return donService.ajouterDon(donRequest, email);
    }

    @PreAuthorize("hasRole('DONATEUR')")
    @GetMapping("/mes-dons")
    public ResponseEntity<List<DonResponse>> getMesDons(Authentication authentication) {
        String email = authentication.getName();
        List<DonResponse> dons = donService.getMesDons(email);
        return ResponseEntity.ok(dons);
    }

    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @GetMapping
    public List<DonAdminResponse> getAllDons() {
        return donService.getAllDons().stream().map(d -> DonAdminResponse.builder()
                .idDon(d.getIdDon())
                .nomDonateur(d.getDonateur().getNom())
                .prenomDonateur(d.getDonateur().getPrenom())
                .typeAliment(d.getTypeAliment())
                .quantite(d.getQuantite())
                .unite(d.getUnite())
                .datePublication(d.getDatePublication())
                .datePeremption(d.getDatePeremption())
                .localisation(d.getLocalisation())
                .statut(d.getStatut())
                .description(d.getDescription())
                .etatAliment(d.getEtatAliment())
                .urlPhoto1(d.getUrlPhoto1())
                .notes(d.getNotes())
                .motifRefus(d.getMotifRefus())
                .build()
        ).toList();
    }

    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @PutMapping("/{idDon}/valider/{idAdministrateur}")
    public DonResponse validerDon(@PathVariable Long idDon, @PathVariable Long idAdministrateur) throws Exception {
        return donService.validerDon(idDon,idAdministrateur);
    }

    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @PutMapping("/{idDon}/refuser/{idAdministrateur}")
    public DonResponse refuserDon(@PathVariable Long idDon, @PathVariable Long idAdministrateur, @RequestBody RefusDonRequest refusRequest) throws Exception {
        return donService.refuserDon(idDon,idAdministrateur, refusRequest.getMotifRefusDon());
    }

    @PreAuthorize("hasRole('ADMINISTRATEUR') or hasRole('ASSOCIATION')")
    @GetMapping("/valides")
    public ResponseEntity<List<DonResponse>> getDonValides(){
        List<DonResponse> donResponses = donService.recupererLesDonsValides();
        return ResponseEntity.ok().body(donResponses);
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PutMapping("/{idDon}/adopter/{idAssociation}")
    public DonResponse adopterDon(@PathVariable Long idDon, @PathVariable Long idAssociation) throws Exception {
        return donService.adopterUnDon(idDon,idAssociation);
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PutMapping("/{idDon}/annulerAdoption/{idAssociation}")
    public DonResponse annulerAdoptionDon(@PathVariable Long idDon, @PathVariable Long idAssociation) throws Exception {
        return donService.annulerAdoptionDon(idDon,idAssociation);
    }

    @PreAuthorize("hasRole('ASSOCIATION')")
    @PutMapping("/{idDon}/validation_sanitaire/{idAssociation}")
    public ResponseEntity<DonResponse> validerDonSanitaire(@RequestBody ValidationSanitaireRequest donRequest, @PathVariable Long idDon, @PathVariable Long idAssociation) throws Exception {
        DonResponse donResponse = donService.validerSanitaireDon(idDon,idAssociation,donRequest);
        return ResponseEntity.ok().body(donResponse);
    }
}
