package ecommerce_backend.controller;

import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.service.ImageStorageService;

@RestController
@RequestMapping("/api/admin/uploads")
public class ImageUploadController {

    private final ImageStorageService imageStorageService;

    public ImageUploadController(ImageStorageService imageStorageService) {
        this.imageStorageService = imageStorageService;
    }

    /*
     * POST /api/admin/uploads/image
     * form-data: file (image), folder (products | categories | banners | brands | general)
     *
     * Returns the permanent Cloudinary URL. Save that URL in imageUrl / logoUrl fields.
     */
    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "general") String folder) {

        String url = imageStorageService.uploadImage(file, folder);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Image uploaded successfully",
                        Map.of("url", url),
                        null
                )
        );
    }

    /*
     * POST /api/admin/uploads/image-base64
     * JSON body: { "image": "data:image/png;base64,....", "folder": "products" }
     *
     * Converts the base64 image to a Cloudinary URL. Save that URL
     * (NOT the base64 text) in imageUrl / logoUrl fields.
     */
    @PostMapping(value = "/image-base64", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadBase64Image(
            @RequestBody Map<String, String> body) {

        String url = imageStorageService.uploadBase64(
                body.get("image"),
                body.getOrDefault("folder", "general"));

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Image uploaded successfully",
                        Map.of("url", url),
                        null
                )
        );
    }
}