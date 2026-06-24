package ma.emsi.PIGCA.don.dto;

import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.common.enums.TypeAlimentDon;
import ma.emsi.PIGCA.common.enums.UniteDon;

import java.time.LocalDate;
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DonRequest {
    private Long donateur;
    private TypeAlimentDon typeAliment;
    private Double quantite;
    private UniteDon unite;
    private LocalDate datePeremption;
    private String localisation;
    private Double latitude;
    private Double longitude;
    private String description;
    private String etatAliment;
    private String urlPhoto1;
    private String urlPhoto2;
    private String urlPhoto3;
    private String notes;

}
