package com.beahuman.controller;

import com.beahuman.dto.HumanizationRequest;
import com.beahuman.dto.HumanizationResponse;
import com.beahuman.humanizer.HumanizationEngineFactory;
import com.beahuman.humanizer.HumanizationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/humanizer")
public class HumanizerController {

    private final HumanizationEngineFactory engineFactory;

    public HumanizerController(HumanizationEngineFactory engineFactory) {
        this.engineFactory = engineFactory;
    }

    @PostMapping("/humanize")
    public ResponseEntity<HumanizationResponse> humanize(@Valid @RequestBody HumanizationRequest request) {
        HumanizationService engine = engineFactory.getEngine(request);
        HumanizationResponse response = engine.humanize(request);
        return ResponseEntity.ok(response);
    }
}
