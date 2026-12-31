package ecommerce_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ProfileDtos.ChangePasswordRequest;
import ecommerce_backend.dto.ProfileDtos.ProfileResponse;
import ecommerce_backend.dto.ProfileDtos.UpdateProfileRequest;
import ecommerce_backend.service.ProfileService;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<ProfileResponse>> getProfile(
            Authentication authentication) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Profile fetched successfully",
                profileService.getProfile(email(authentication)),
                null
        ));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<ProfileResponse>> updateProfile(
            @RequestBody UpdateProfileRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Profile updated successfully",
                profileService.updateProfile(email(authentication), request),
                null
        ));
    }

    @PutMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        profileService.changePassword(email(authentication), request);

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Password changed. Please sign in again.",
                null,
                null
        ));
    }

    private String email(Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return authentication.getName();
    }
}