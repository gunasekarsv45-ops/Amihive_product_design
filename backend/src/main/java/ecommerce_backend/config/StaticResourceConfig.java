package ecommerce_backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class StaticResourceConfig implements WebMvcConfigurer {

    private static final Logger log =
            LoggerFactory.getLogger(StaticResourceConfig.class);

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();

        try {
            Files.createDirectories(dir.resolve("products"));
            Files.createDirectories(dir.resolve("categories"));
            Files.createDirectories(dir.resolve("banners"));
        } catch (Exception e) {
            log.warn("Could not create upload folders under {}", dir, e);
        }

        String location = dir.toUri().toString();
        if (!location.endsWith("/")) {
            location = location + "/";
        }

        log.info("Serving /images/** from: {}", location);

        registry.addResourceHandler("/images/**")
                .addResourceLocations(location);
    }
}