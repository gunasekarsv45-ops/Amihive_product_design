package ecommerce_backend.service;

import java.io.IOException;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

@Service
public class ImageStorageService {

    private static final Logger log =
            LoggerFactory.getLogger(ImageStorageService.class);

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/pjpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/svg+xml",
            "image/avif",
            "image/bmp",
            "image/heic",
            "image/heif"
    );

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "jpg", "jpeg", "png", "webp", "gif", "svg", "avif", "bmp", "heic", "heif"
    );

    private static final Set<String> ALLOWED_FOLDERS = Set.of(
            "products",
            "categories",
            "banners",
            "brands",
            "reviews",
            "general"
    );

    // 10 MB of image data
    private static final long MAX_BYTES = 10L * 1024 * 1024;

    private final Cloudinary cloudinary;

    @Value("${cloudinary.cloud-name:}")
    private String cloudName;

    @Value("${cloudinary.api-key:}")
    private String apiKey;

    @Value("${cloudinary.api-secret:}")
    private String apiSecret;

    public ImageStorageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    // =========================================================
    // UPLOAD FROM ADMIN (multipart file)
    // =========================================================
    public String uploadImage(MultipartFile file, String folder) {

        ensureConfigured();

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image file is required");
        }

        if (!isAllowedFile(file)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only image files (JPG, PNG, WEBP, GIF, SVG, AVIF, BMP, HEIC) are allowed");
        }

        try {
            return doUpload(file.getBytes(), folder);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            log.error("Cloudinary upload failed (multipart): {}", e.getMessage(), e);
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Image upload to Cloudinary failed: " + e.getMessage());
        }
    }

    // =========================================================
    // UPLOAD FROM ADMIN (base64 / data URI)
    // Accepts "data:image/png;base64,AAAA..." and uploads it to
    // Cloudinary. Only the short URL is stored in the database.
    // =========================================================
    public String uploadBase64(String dataUri, String folder) {

        ensureConfigured();

        if (dataUri == null || dataUri.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Base64 image is required");
        }

        String value = dataUri.trim();

        if (!value.regionMatches(true, 0, "data:image/", 0, 11)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image must be a data URI like data:image/png;base64,....");
        }

        int comma = value.indexOf(',');

        if (comma < 0 || !value.substring(0, comma).toLowerCase(Locale.ROOT).contains(";base64")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid base64 image format");
        }

        String mime = value.substring(5, value.indexOf(';')).toLowerCase(Locale.ROOT);

        if (!ALLOWED_TYPES.contains(mime)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported image type: " + mime);
        }

        // Approximate decoded size = base64 length * 3 / 4
        long approxBytes = (long) (value.length() - comma - 1) * 3 / 4;

        if (approxBytes > MAX_BYTES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image is too large (max 10 MB)");
        }

        try {
            Map<?, ?> result = cloudinary.uploader().upload(
                    value,
                    ObjectUtils.asMap(
                            "folder", "amihive/" + safeFolder(folder),
                            "resource_type", "image"
                    ));

            return readUrl(result);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            log.error("Cloudinary upload failed (base64): {}", e.getMessage(), e);
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Image upload to Cloudinary failed: " + e.getMessage());
        }
    }

    // =========================================================
    // UPLOAD FROM DISK (used by the one-time migration)
    // Same publicId always gives the same URL, so re-runs are safe.
    // =========================================================
    public String uploadLocalFile(Path file, String publicId) throws IOException {

        ensureConfigured();

        Map<?, ?> result = cloudinary.uploader().upload(
                file.toFile(),
                ObjectUtils.asMap(
                        "public_id", publicId,
                        "overwrite", true,
                        "unique_filename", false,
                        "use_filename", false,
                        "invalidate", true,
                        "resource_type", "image"
                ));

        return (String) result.get("secure_url");
    }

    // =========================================================
    // HELPERS
    // =========================================================
    private String doUpload(byte[] bytes, String folder) throws IOException {

        if (bytes.length > MAX_BYTES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image is too large (max 10 MB)");
        }

        Map<?, ?> result = cloudinary.uploader().upload(
                bytes,
                ObjectUtils.asMap(
                        "folder", "amihive/" + safeFolder(folder),
                        "resource_type", "image"
                ));

        return readUrl(result);
    }

    private String readUrl(Map<?, ?> result) {

        Object url = result == null ? null : result.get("secure_url");

        if (url == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Cloudinary did not return an image URL");
        }

        return url.toString();
    }

    private String safeFolder(String folder) {

        return (folder != null && ALLOWED_FOLDERS.contains(folder.toLowerCase(Locale.ROOT)))
                ? folder.toLowerCase(Locale.ROOT)
                : "general";
    }

    private boolean isAllowedFile(MultipartFile file) {

        String contentType = file.getContentType();

        if (contentType != null) {
            String base = contentType.split(";")[0].trim().toLowerCase(Locale.ROOT);

            if (ALLOWED_TYPES.contains(base)) {
                return true;
            }
        }

        // Fallback: some browsers/devices send application/octet-stream
        String name = file.getOriginalFilename();

        if (name != null && name.contains(".")) {
            String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
            return ALLOWED_EXTENSIONS.contains(ext);
        }

        return false;
    }

    private void ensureConfigured() {

        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, "
                            + "CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.");
        }
    }
}