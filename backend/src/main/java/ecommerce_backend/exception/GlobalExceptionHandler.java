package ecommerce_backend.exception;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>>
            handleResponseStatusException(
                    ResponseStatusException ex,
                    HttpServletRequest request) {

        log.warn(
                "Application request failed | method={} | path={} | status={} | reason={}",
                request.getMethod(),
                request.getRequestURI(),
                ex.getStatusCode().value(),
                ex.getReason()
        );

        Map<String, Object> response =
                new HashMap<>();

        response.put("success", false);
        response.put("message", ex.getReason());
        response.put("data", null);
        response.put(
                "error",
                ex.getStatusCode().toString()
        );

        return ResponseEntity
                .status(ex.getStatusCode())
                .body(response);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>>
            handleRuntimeException(
                    RuntimeException ex,
                    HttpServletRequest request) {

        log.error(
                "Unhandled application error | method={} | path={} | errorType={} | message={}",
                request.getMethod(),
                request.getRequestURI(),
                ex.getClass().getSimpleName(),
                ex.getMessage(),
                ex
        );

        Map<String, Object> response =
                new HashMap<>();

        response.put("success", false);
        response.put("message", ex.getMessage());
        response.put("data", null);
        response.put("error", "BAD_REQUEST");

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(response);
    }
}