package ma.emsi.PIGCA.collecte.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.association.entity.AssociationEntity;
import ma.emsi.PIGCA.common.enums.StatutCollecte;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.TypeAlimentDon;
import ma.emsi.PIGCA.common.enums.UniteDon;
import ma.emsi.PIGCA.don.entity.DonEntity;

import java.time.LocalDate;
import java.time.LocalDateTime;

//Response DTO
//→ données RENVOYÉES par le backend vers le client
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CollecteResponse {
    private Long idCollecte;
    private Long idAssociation;
    private String nomAssociation;
    private Long idDon;
    private StatutDon statutDon;
    private Long idLivreur;
    private TypeAlimentDon typeAliment;
    private UniteDon unite;
    private LocalDate datePeremption;
    private String localisation;
    private Double latitude;
    private Double longitude;
    private String description;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private StatutCollecte statutCollecte;
    private Double quantitePrevue;
    private Double quantiteReelle;
    private Integer tauxReussite;
    private Integer pointsCollecte;
    private String notes;
}
