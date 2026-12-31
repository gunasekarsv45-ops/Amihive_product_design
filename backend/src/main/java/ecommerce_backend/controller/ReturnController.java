package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ReturnRequest;
import ecommerce_backend.dto.ReturnResponse;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.ReturnService;

@RestController
@RequestMapping("/api/returns")
public class ReturnController {

    private final ReturnService returnService;
    private final UserRepository userRepository;

    public ReturnController(
            ReturnService returnService,
            UserRepository userRepository) {

        this.returnService = returnService;
        this.userRepository = userRepository;
    }

    // CUSTOMER: REQUEST RETURN
    @PostMapping
    public ResponseEntity<ApiResponse<ReturnResponse>> createReturn(
            @RequestBody ReturnRequest request,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        ReturnResponse response =
                returnService.createReturn(request, user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        new ApiResponse<>(
                                true,
                                "Return request created successfully",
                                response,
                                null
                        )
                );
    }

    // CUSTOMER: GET MY RETURNS
    @GetMapping
    public ResponseEntity<ApiResponse<List<ReturnResponse>>> getMyReturns(
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        List<ReturnResponse> returns =
                returnService.getMyReturns(user);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Returns retrieved successfully",
                        returns,
                        null
                )
        );
    }

    // CUSTOMER: GET MY RETURN BY ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ReturnResponse>> getMyReturnById(
            @PathVariable Long id,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        ReturnResponse response =
                returnService.getMyReturnById(id, user);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Return retrieved successfully",
                        response,
                        null
                )
        );
    }

    // GET USER FROM JWT AUTHENTICATION
    private User getAuthenticatedUser(
            Authentication authentication) {

        if (authentication == null ||
                authentication.getName() == null) {

            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new org.springframework.web.server.ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"));
    }
}