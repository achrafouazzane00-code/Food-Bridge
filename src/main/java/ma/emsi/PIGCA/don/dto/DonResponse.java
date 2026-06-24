package ma.emsi.PIGCA.don.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.common.enums.StatutDon;
import ma.emsi.PIGCA.common.enums.TypeAlimentDon;
import ma.emsi.PIGCA.common.enums.UniteDon;
import ma.emsi.PIGCA.donateur.entity.DonateurEntity;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DonResponse {
    private Long idDon;
    private String nomDonateur;
    private TypeAlimentDon typeAliment;
    private Double quantite;
    private UniteDon unite;
    private LocalDate datePublication;
    private LocalDate datePeremption;
    private String localisation;
    private StatutDon statut;
    private String description;
    private String etatAliment;
    private String urlPhoto1;
    private String urlPhoto2;
    private String urlPhoto3;
    private String notes;
    private String motifRefus;
}
