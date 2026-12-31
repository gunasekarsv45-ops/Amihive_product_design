package ecommerce_backend.config;

import java.io.IOException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class RequestLoggingFilter extends OncePerRequestFilter {

    private static final Logger log =
            LoggerFactory.getLogger(RequestLoggingFilter.class);

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        long startTime = System.currentTimeMillis();

        String method = request.getMethod();
        String requestUri = request.getRequestURI();

        try {

            filterChain.doFilter(request, response);

        } finally {

            long duration =
                    System.currentTimeMillis() - startTime;

            int status =
                    response.getStatus();

            String logMessage =
                    method
                            + " "
                            + requestUri
                            + " | status="
                            + status
                            + " | duration="
                            + duration
                            + "ms";

            if (status >= 500) {

                log.error(logMessage);

            } else if (status >= 400) {

                log.warn(logMessage);

            } else {

                log.info(logMessage);
            }
        }
    }
}