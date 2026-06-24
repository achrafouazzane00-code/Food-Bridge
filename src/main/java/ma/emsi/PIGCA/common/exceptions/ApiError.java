package ma.emsi.PIGCA.common.exceptions;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ApiError {

    private int status;
    private String message;
    private String timestamp;

    public ApiError(int i, String quantiteIllogique) {
        this.status = i;
        this.message = quantiteIllogique;
        this.timestamp = LocalDateTime.now().toString();
    }
}
