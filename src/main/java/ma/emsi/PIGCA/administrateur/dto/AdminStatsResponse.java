package ma.emsi.PIGCA.administrateur.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AdminStatsResponse {
    private long totalDons;
    private long donsEnAttente;
    private long donsValides;
    private long totalAssociations;
    private long associationsEnAttente;
    private long totalLivreurs;
    private long livreursEnAttente;
    private long totalDonateurs;
}