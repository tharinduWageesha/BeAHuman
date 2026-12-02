package com.beahuman.humanizer;

import com.beahuman.dto.HumanizationRequest;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;

@Component
public class HumanizationEngineFactory {

    private final HumanizationService basicService;
    private final HumanizationService aiService;

    public HumanizationEngineFactory(
            @Qualifier("basicHumanizationService") HumanizationService basicService,
            @Qualifier("aiHumanizationService") HumanizationService aiService) {
        this.basicService = basicService;
        this.aiService = aiService;
    }

    public HumanizationService getEngine(HumanizationRequest request) {
        if (request != null && request.getApiKey() != null && !request.getApiKey().isBlank()) {
            return aiService;
        }
        if (aiService.isAvailable()) {
            return aiService;
        }
        return basicService;
    }

    public HumanizationService getEngine() {
        if (aiService.isAvailable()) {
            return aiService;
        }
        return basicService;
    }

    public HumanizationService getBasicEngine() {
        return basicService;
    }

    public HumanizationService getAiEngine() {
        return aiService;
    }
}
