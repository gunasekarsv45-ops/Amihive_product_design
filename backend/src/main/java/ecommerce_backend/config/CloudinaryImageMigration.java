package ecommerce_backend.config;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import ecommerce_backend.service.ImageStorageService;

@Component
@ConditionalOnProperty(name = "cloudinary.migrate-on-startup", havingValue = "true")
public class CloudinaryImageMigration implements CommandLineRunner {

    private static final Logger log =
            LoggerFactory.getLogger(CloudinaryImageMigration.class);

    private static final String PREFIX = "/images/";

    // Matches "/images/x/y.jpg" and "http://localhost:8585/images/x/y.jpg"
    private static final Pattern IMAGE_TOKEN = Pattern.compile(
            "(?:https?://(?:localhost|127\\.0\\.0\\.1):\\d+)?(/images/[^\"\\s,\\]\\\\)]+)");

    private final JdbcTemplate jdbc;
    private final ImageStorageService imageStorageService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    public CloudinaryImageMigration(
            JdbcTemplate jdbc,
            ImageStorageService imageStorageService) {

        this.jdbc = jdbc;
        this.imageStorageService = imageStorageService;
    }

    private record Target(String table, String column, String type, String token, String path) {}

    @Override
    public void run(String... args) {

        Path root = Paths.get(uploadDir).toAbsolutePath().normalize();

        log.info("=== Cloudinary migration started. Local image folder: {} ===", root);

        // 1. Find every column that holds /images/ values
        List<Map<String, Object>> columns = jdbc.queryForList(
                "SELECT c.table_name, c.column_name, c.data_type "
                        + "FROM information_schema.columns c "
                        + "JOIN information_schema.tables t "
                        + "  ON t.table_schema = c.table_schema AND t.table_name = c.table_name "
                        + "WHERE c.table_schema = 'public' "
                        + "  AND t.table_type = 'BASE TABLE' "
                        + "  AND c.data_type IN ('character varying', 'text', 'jsonb') "
                        + "ORDER BY c.table_name, c.column_name");

        List<Target> targets = new ArrayList<>();
        Set<String> distinctPaths = new LinkedHashSet<>();

        for (Map<String, Object> col : columns) {

            String table = (String) col.get("table_name");
            String column = (String) col.get("column_name");
            String type = (String) col.get("data_type");

            List<String> values;

            try {
                values = jdbc.queryForList(
                        "SELECT DISTINCT \"" + column + "\"::text FROM \"" + table + "\" "
                                + "WHERE \"" + column + "\"::text LIKE '%/images/%'",
                        String.class);
            } catch (RuntimeException e) {
                log.warn("Skipping {}.{}: {}", table, column, e.getMessage());
                continue;
            }

            Set<String> seenTokens = new LinkedHashSet<>();

            for (String value : values) {

                if (value == null) {
                    continue;
                }

                Matcher m = IMAGE_TOKEN.matcher(value);

                while (m.find()) {
                    String token = m.group(0);
                    String path = m.group(1);

                    if (seenTokens.add(token)) {
                        targets.add(new Target(table, column, type, token, path));
                        distinctPaths.add(path);
                    }
                }
            }
        }

        log.info("Found {} distinct image paths in the database", distinctPaths.size());

        // 2. Upload each distinct file once
        Map<String, String> urlByPath = new HashMap<>();
        List<String> missing = new ArrayList<>();
        List<String> failed = new ArrayList<>();

        for (String path : distinctPaths) {

            String relative = path.substring(PREFIX.length());
            Path file = root.resolve(relative).normalize();

            if (!file.startsWith(root) || !Files.isRegularFile(file)) {
                missing.add(path);
                continue;
            }

            String publicId = "amihive/" + stripExtension(relative);

            try {
                String url = imageStorageService.uploadLocalFile(file, publicId);
                urlByPath.put(path, url);
                log.info("Uploaded {} -> {}", path, url);
            } catch (Exception e) {
                failed.add(path);
                log.error("Upload failed for {}: {}", path, e.getMessage());
            }
        }

        // 3. Rewrite DB values (longest token first so localhost-prefixed values win)
        Map<String, Integer> updatedRows = new LinkedHashMap<>();

        targets.sort(Comparator.comparingInt((Target t) -> t.token().length()).reversed());

        for (Target t : targets) {

            String url = urlByPath.get(t.path());

            if (url == null) {
                continue;
            }

            String cast = "jsonb".equals(t.type()) ? "::jsonb" : "";

            int rows = jdbc.update(
                    "UPDATE \"" + t.table() + "\" "
                            + "SET \"" + t.column() + "\" = "
                            + "replace(\"" + t.column() + "\"::text, ?, ?)" + cast + " "
                            + "WHERE position(? in \"" + t.column() + "\"::text) > 0",
                    t.token(), url, t.token());

            updatedRows.merge(t.table() + "." + t.column(), rows, Integer::sum);
        }

        updatedRows.forEach((k, v) -> log.info("Updated {} -> {} row(s)", k, v));

        if (!missing.isEmpty()) {
            log.warn("{} file(s) not found in {} (left unchanged): {}", missing.size(), root, missing);
        }

        if (!failed.isEmpty()) {
            log.warn("{} upload(s) failed (left unchanged): {}", failed.size(), failed);
        }

        log.info("=== Cloudinary migration finished: {} uploaded, {} missing, {} failed. "
                + "Stop the app and set CLOUDINARY_MIGRATE=false. ===",
                urlByPath.size(), missing.size(), failed.size());
    }

    private static String stripExtension(String relative) {

        int dot = relative.lastIndexOf('.');
        int slash = relative.lastIndexOf('/');

        return (dot > slash) ? relative.substring(0, dot) : relative;
    }
}