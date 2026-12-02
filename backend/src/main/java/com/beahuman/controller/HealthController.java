package com.beahuman.controller;

import com.beahuman.humanizer.HumanizationEngineFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final HumanizationEngineFactory engineFactory;

    public HealthController(HumanizationEngineFactory engineFactory) {
        this.engineFactory = engineFactory;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "app", "BeAHuman Backend",
                "version", "1.0.0",
                "timestamp", Instant.now().toString(),
                "aiConfigured", engineFactory.getAiEngine().isAvailable(),
                "activeEngine", engineFactory.getEngine().getEngineName(),
                "languagesSupported", new String[]{"EN", "SI", "TA"}
        ));
    }
}
