package com.beahuman.humanizer;

import com.beahuman.dto.HumanizationRequest;
import com.beahuman.dto.HumanizationResponse;
import com.beahuman.model.HumanizationLevel;
import com.beahuman.model.SupportedLanguage;
import com.beahuman.model.WritingStyle;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service("aiHumanizationService")
public class AIHumanizationService implements HumanizationService {

    private static final Logger log = LoggerFactory.getLogger(AIHumanizationService.class);

    @Value("${humanizer.api.url:}")
    private String defaultApiUrl;

    @Value("${humanizer.api.key:}")
    private String defaultApiKey;

    @Value("${humanizer.api.model:gemini-1.5-flash}")
    private String defaultModelName;

    @Value("${humanizer.api.timeout-seconds:30}")
    private int timeoutSeconds;

    private final BasicHumanizationService fallbackService;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AIHumanizationService(BasicHumanizationService fallbackService, ObjectMapper objectMapper) {
        this.fallbackService = fallbackService;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(12))
                .build();
    }

    @Override
    public boolean isAvailable() {
        return (defaultApiUrl != null && !defaultApiUrl.isBlank()) || (defaultApiKey != null && !defaultApiKey.isBlank());
    }

    public boolean isRequestEligibleForAi(HumanizationRequest request) {
        if (request.getApiKey() != null && !request.getApiKey().isBlank()) {
            return true;
        }
        return isAvailable();
    }

    @Override
    public String getEngineName() {
        return "Neural Language Model";
    }

    @Override
    public HumanizationResponse humanize(HumanizationRequest request) {
        String effectiveKey = (request.getApiKey() != null && !request.getApiKey().isBlank())
                ? request.getApiKey().trim() : defaultApiKey;

        if (effectiveKey == null || effectiveKey.isBlank()) {
            return fallbackService.humanize(request);
        }

        try {
            String humanizedText = callAiModel(request, effectiveKey);
            int words = humanizedText.trim().split("\\s+").length;
            SupportedLanguage lang = request.getLanguage() != null && request.getLanguage() != SupportedLanguage.AUTO
                    ? request.getLanguage() : SupportedLanguage.detect(humanizedText);

            String engineLabel = detectProviderLabel(request, effectiveKey);

            return new HumanizationResponse(
                    request.getText(),
                    humanizedText,
                    words,
                    lang,
                    request.getLevel(),
                    request.getStyle(),
                    engineLabel,
                    "Humanized using high-precision neural intelligence (" + engineLabel + ")."
            );
        } catch (Exception e) {
            log.warn("Error calling AI model: {}. Falling back to Smart Pattern Engine.", e.getMessage());
            HumanizationResponse resp = fallbackService.humanize(request);
            resp.setNote("Neural AI call did not complete (" + e.getMessage() + "). Upgraded Smart Pattern Engine was applied as fallback.");
            return resp;
        }
    }

    private String callAiModel(HumanizationRequest request, String effectiveKey) throws Exception {
        String provider = request.getApiProvider();
        if (provider == null || provider.isBlank() || "auto".equalsIgnoreCase(provider)) {
            if (effectiveKey.startsWith("AIzaSy")) {
                provider = "gemini";
            } else if (effectiveKey.startsWith("gsk_")) {
                provider = "groq";
            } else {
                provider = "openai";
            }
        }

        if ("gemini".equalsIgnoreCase(provider)) {
            return callGemini(request, effectiveKey);
        } else if ("groq".equalsIgnoreCase(provider)) {
            return callOpenAiCompatible(request, effectiveKey, "https://api.groq.com/openai/v1/chat/completions",
                    request.getModel() != null && !request.getModel().isBlank() ? request.getModel() : "llama-3.3-70b-versatile");
        } else {
            String targetUrl = (defaultApiUrl != null && !defaultApiUrl.isBlank()) ? defaultApiUrl : "https://api.openai.com/v1/chat/completions";
            String targetModel = (request.getModel() != null && !request.getModel().isBlank()) ? request.getModel() : defaultModelName;
            return callOpenAiCompatible(request, effectiveKey, targetUrl, targetModel);
        }
    }

    private String callGemini(HumanizationRequest request, String key) throws Exception {
        String model = (request.getModel() != null && !request.getModel().isBlank()) ? request.getModel() : "gemini-1.5-flash";
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + key;

        String systemPrompt = buildSystemPrompt(request.getLevel(), request.getStyle(), request.getLanguage());
        String fullUserPrompt = systemPrompt + "\n\nText to humanize:\n" + request.getText();

        Map<String, Object> payload = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", fullUserPrompt)
                        ))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.75,
                        "maxOutputTokens", 4096
                )
        );

        String jsonBody = objectMapper.writeValueAsString(payload);

        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        HttpResponse<String> response = httpClient.send(req, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("Gemini API returned HTTP " + response.statusCode() + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode candidates = root.path("candidates");
        if (candidates.isArray() && !candidates.isEmpty()) {
            JsonNode parts = candidates.get(0).path("content").path("parts");
            if (parts.isArray() && !parts.isEmpty()) {
                return parts.get(0).path("text").asText().trim();
            }
        }

        throw new RuntimeException("Empty response received from Gemini API");
    }

    private String callOpenAiCompatible(HumanizationRequest request, String key, String endpoint, String model) throws Exception {
        String systemPrompt = buildSystemPrompt(request.getLevel(), request.getStyle(), request.getLanguage());

        Map<String, Object> payload = new HashMap<>();
        payload.put("model", model);
        payload.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", request.getText())
        ));
        payload.put("temperature", 0.75);

        String jsonBody = objectMapper.writeValueAsString(payload);

        HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody));

        if (key != null && !key.isBlank()) {
            reqBuilder.header("Authorization", "Bearer " + key);
        }

        HttpResponse<String> response = httpClient.send(reqBuilder.build(), HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("AI API returned HTTP " + response.statusCode() + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode choices = root.path("choices");
        if (choices.isArray() && !choices.isEmpty()) {
            return choices.get(0).path("message").path("content").asText().trim();
        }

        throw new RuntimeException("Unexpected response format from AI API");
    }

    private String detectProviderLabel(HumanizationRequest request, String key) {
        if (request.getApiProvider() != null && !request.getApiProvider().isBlank()) {
            return request.getApiProvider().toUpperCase() + " AI";
        }
        if (key.startsWith("AIzaSy")) return "Google Gemini";
        if (key.startsWith("gsk_")) return "Groq LLaMA";
        return "Neural LLM";
    }

    private String buildSystemPrompt(HumanizationLevel level, WritingStyle style, SupportedLanguage lang) {
        String langName = (lang == SupportedLanguage.SI ? "Sinhala" : lang == SupportedLanguage.TA ? "Tamil" : "English");

        return "You are BeAHuman, an elite multilingual text humanizer and prose stylist.\n" +
                "YOUR GOAL: Substantially improve the text so it reads with natural human cadence, high sentence burstiness, and genuine expressive depth, avoiding monotonous AI uniformity.\n" +
                "CRITICAL MANDATES:\n" +
                "1. PRESERVE EVERY FACT, DATA POINT, NUMBER, DATE, CITATION, HEADING, AND ENTITY NAME. Do not omit any core information.\n" +
                "2. TARGET LANGUAGE: Write in natural, native " + langName + ". DO NOT translate unless explicitly requested.\n" +
                "3. WRITING STYLE: " + (style != null ? style.name() : "Standard") + ".\n" +
                "4. HUMANIZATION LEVEL: " + (level != null ? level.name() : "Standard") + ".\n" +
                "5. PROSE RESTRUCTURING: Alternate between short punchy sentences and fluid complex sentences. Eliminate AI clichés (e.g. 'delve into', 'in conclusion', 'testament to', 'rich tapestry', 'furthermore', 'it is important to remember').\n" +
                "6. NEVER insert synthetic grammar mistakes or typos.\n" +
                "7. RETURN ONLY the final polished humanized text. Do NOT include greetings, preamble, notes, or markdown fences.";
    }
}
