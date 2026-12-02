package com.beahuman.config;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.IOException;
import java.util.Arrays;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Configuration
@Order(Ordered.HIGHEST_PRECEDENCE)
public class WebConfig implements WebMvcConfigurer, Filter {

    @Value("${app.cors.allowed-origins:http://localhost:4200,http://localhost:4300}")
    private String allowedOrigins;

    // Lightweight in-memory rate limiter: max 60 requests per minute per client IP
    private static final int MAX_REQUESTS_PER_MINUTE = 60;
    private final Map<String, ClientRateLimit> clientLimits = new ConcurrentHashMap<>();

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        if (allowedOrigins != null && allowedOrigins.contains("*")) {
            registry.addMapping("/api/**")
                    .allowedOriginPatterns("*")
                    .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                    .allowedHeaders("*")
                    .exposedHeaders("Content-Disposition")
                    .allowCredentials(true)
                    .maxAge(3600);
        } else {
            String[] origins = Arrays.stream(allowedOrigins.split(","))
                    .map(String::trim)
                    .toArray(String[]::new);

            registry.addMapping("/api/**")
                    .allowedOrigins(origins)
                    .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                    .allowedHeaders("*")
                    .exposedHeaders("Content-Disposition")
                    .allowCredentials(true)
                    .maxAge(3600);
        }
    }

    @Override
    public void addResourceHandlers(org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new org.springframework.web.servlet.resource.PathResourceResolver() {
                    @Override
                    protected org.springframework.core.io.Resource getResource(String resourcePath, org.springframework.core.io.Resource location) throws IOException {
                        org.springframework.core.io.Resource requestedResource = location.createRelative(resourcePath);
                        return (requestedResource.exists() && requestedResource.isReadable())
                                ? requestedResource
                                : new org.springframework.core.io.ClassPathResource("/static/index.html");
                    }
                });
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse res = (HttpServletResponse) response;

        // Security headers
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("X-Frame-Options", "DENY");
        res.setHeader("X-XSS-Protection", "1; mode=block");
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");

        // Rate limit check for API requests (skip health and options)
        String path = req.getRequestURI();
        if (path != null && path.startsWith("/api/") && !"OPTIONS".equalsIgnoreCase(req.getMethod()) && !path.equals("/api/health")) {
            String clientIp = getClientIp(req);
            if (isRateLimited(clientIp)) {
                res.setStatus(429);
                res.setContentType("application/json");
                res.getWriter().write("{\"status\":429,\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded. Please wait a moment before sending more requests.\"}");
                return;
            }
        }

        chain.doFilter(request, response);
    }

    private boolean isRateLimited(String clientIp) {
        long currentMinute = System.currentTimeMillis() / 60000;
        ClientRateLimit limit = clientLimits.compute(clientIp, (ip, current) -> {
            if (current == null || current.minuteWindow != currentMinute) {
                return new ClientRateLimit(currentMinute, new AtomicInteger(1));
            }
            current.counter.incrementAndGet();
            return current;
        });

        // Periodic cleanup of stale IPs
        if (clientLimits.size() > 5000) {
            clientLimits.entrySet().removeIf(entry -> entry.getValue().minuteWindow < currentMinute - 2);
        }

        return limit.counter.get() > MAX_REQUESTS_PER_MINUTE;
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private static class ClientRateLimit {
        final long minuteWindow;
        final AtomicInteger counter;

        ClientRateLimit(long minuteWindow, AtomicInteger counter) {
            this.minuteWindow = minuteWindow;
            this.counter = counter;
        }
    }
}
