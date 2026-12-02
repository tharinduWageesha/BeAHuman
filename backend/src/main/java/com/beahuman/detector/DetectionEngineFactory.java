package com.beahuman.detector;

import com.beahuman.dto.DetectionRequest;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;

@Component
public class DetectionEngineFactory {

    private final DetectionService heuristicService;
    private final AIDetectionService aiService;

    public DetectionEngineFactory(
            @Qualifier("heuristicDetectionService") DetectionService heuristicService,
            AIDetectionService aiService) {
        this.heuristicService = heuristicService;
        this.aiService = aiService;
    }

    public DetectionService getEngine(DetectionRequest request) {
        if (request != null && "neural".equalsIgnoreCase(request.getEngine())) {
            return aiService;
        }
        if (request != null && request.getApiKey() != null && !request.getApiKey().isBlank()) {
            return aiService;
        }
        if (aiService.isAvailable() && (request == null || !"offline".equalsIgnoreCase(request.getEngine()))) {
            return aiService;
        }
        return heuristicService;
    }

    public DetectionService getHeuristicEngine() {
        return heuristicService;
    }

    public DetectionService getAiEngine() {
        return aiService;
    }
}
