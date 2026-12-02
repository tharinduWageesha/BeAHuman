package com.beahuman.controller;

import com.beahuman.detector.DetectionEngineFactory;
import com.beahuman.detector.DetectionService;
import com.beahuman.dto.DetectionRequest;
import com.beahuman.dto.DetectionResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/detector")
public class DetectorController {

    private final DetectionEngineFactory engineFactory;

    public DetectorController(DetectionEngineFactory engineFactory) {
        this.engineFactory = engineFactory;
    }

    @PostMapping("/analyze")
    public ResponseEntity<DetectionResponse> analyze(@Valid @RequestBody DetectionRequest request) {
        DetectionService service = engineFactory.getEngine(request);
        DetectionResponse response = service.analyze(request);
        return ResponseEntity.ok(response);
    }
}
