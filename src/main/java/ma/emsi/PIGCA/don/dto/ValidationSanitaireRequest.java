package ma.emsi.PIGCA.don.dto;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.emsi.PIGCA.common.enums.StatutValidationSanitaire;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
public class ValidationSanitaireRequest {
    private String nomDrSanitaire;

    private String noteSanitaire;

    private String commentaireSanitaire;
}
