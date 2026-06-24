package ma.emsi.PIGCA.common.exceptions;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseBody;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleExcpetion(Exception e){


            ApiError a = new ApiError(400,e.getMessage());
            return  ResponseEntity.badRequest().body(a);

    }
}
