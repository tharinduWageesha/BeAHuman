package com.beahuman.detector;

import com.beahuman.dto.DetectionRequest;
import com.beahuman.dto.DetectionResponse;
import com.beahuman.model.Classification;
import com.beahuman.model.Confidence;
import com.beahuman.model.SupportedLanguage;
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
import java.util.*;

@Service("aiDetectionService")
public class AIDetectionService implements DetectionService {

    private static final Logger log = LoggerFactory.getLogger(AIDetectionService.class);

    @Value("${humanizer.api.url:}")
    private String defaultApiUrl;

    @Value("${humanizer.api.key:}")
    private String defaultApiKey;

    @Value("${humanizer.api.model:gemini-1.5-flash}")
    private String defaultModelName;

    @Value("${humanizer.api.timeout-seconds:30}")
    private int timeoutSeconds;

    private final HeuristicDetectionService fallbackService;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AIDetectionService(HeuristicDetectionService fallbackService, ObjectMapper objectMapper) {
        this.fallbackService = fallbackService;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(12))
                .build();
    }

    public boolean isAvailable() {
        return (defaultApiUrl != null && !defaultApiUrl.isBlank()) || (defaultApiKey != null && !defaultApiKey.isBlank());
    }

    public boolean isRequestEligibleForAi(DetectionRequest request) {
        if (request.getApiKey() != null && !request.getApiKey().isBlank()) {
            return true;
        }
        return isAvailable();
    }

    @Override
    public DetectionResponse analyze(DetectionRequest request) {
        String effectiveKey = (request.getApiKey() != null && !request.getApiKey().isBlank())
                ? request.getApiKey().trim() : defaultApiKey;

        if (effectiveKey == null || effectiveKey.isBlank()) {
            return fallbackService.analyze(request);
        }

        try {
            DetectionResponse neuralResponse = callAiDetection(request, effectiveKey);
            return neuralResponse;
        } catch (Exception e) {
            log.warn("Neural AI detector call failed ({}). Falling back to Enhanced Linguistic Engine.", e.getMessage());
            DetectionResponse fallbackResp = fallbackService.analyze(request);
            fallbackResp.setExplanation(fallbackResp.getExplanation() + " (Neural analysis unavailable: " + e.getMessage() + ")");
            return fallbackResp;
        }
    }

    private DetectionResponse callAiDetection(DetectionRequest request, String effectiveKey) throws Exception {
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

        String jsonResult;
        String providerLabel;

        if ("gemini".equalsIgnoreCase(provider)) {
            providerLabel = "Google Gemini Neural Engine";
            jsonResult = callGemini(request, effectiveKey);
        } else if ("groq".equalsIgnoreCase(provider)) {
            providerLabel = "Groq LLaMA Neural Engine";
            String targetModel = (request.getModel() != null && !request.getModel().isBlank())
                    ? request.getModel() : "llama-3.3-70b-versatile";
            jsonResult = callOpenAiCompatible(request, effectiveKey, "https://api.groq.com/openai/v1/chat/completions", targetModel);
        } else {
            providerLabel = "OpenAI-Compatible Neural Engine";
            String targetUrl = (defaultApiUrl != null && !defaultApiUrl.isBlank()) ? defaultApiUrl : "https://api.openai.com/v1/chat/completions";
            String targetModel = (request.getModel() != null && !request.getModel().isBlank()) ? request.getModel() : defaultModelName;
            jsonResult = callOpenAiCompatible(request, effectiveKey, targetUrl, targetModel);
        }

        return parseAiResponse(jsonResult, request, providerLabel);
    }

    private String callGemini(DetectionRequest request, String key) throws Exception {
        String model = (request.getModel() != null && !request.getModel().isBlank()) ? request.getModel() : "gemini-1.5-flash";
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + key;

        String systemPrompt = buildSystemPrompt(request.getLanguage());
        String fullUserPrompt = systemPrompt + "\n\nAnalyze this text:\n\"\"\"" + request.getText() + "\"\"\"";

        Map<String, Object> payload = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", fullUserPrompt)
                        ))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.1,
                        "responseMimeType", "application/json"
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
            throw new RuntimeException("Gemini API HTTP " + response.statusCode() + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode parts = root.path("candidates").path(0).path("content").path("parts");
        if (parts.isArray() && !parts.isEmpty()) {
            return parts.get(0).path("text").asText().trim();
        }

        throw new RuntimeException("Empty response from Gemini API");
    }

    private String callOpenAiCompatible(DetectionRequest request, String key, String endpoint, String model) throws Exception {
        String systemPrompt = buildSystemPrompt(request.getLanguage());

        Map<String, Object> payload = new HashMap<>();
        payload.put("model", model);
        payload.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", request.getText())
        ));
        payload.put("temperature", 0.1);
        payload.put("response_format", Map.of("type", "json_object"));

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
            throw new RuntimeException("AI API HTTP " + response.statusCode() + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode choices = root.path("choices");
        if (choices.isArray() && !choices.isEmpty()) {
            return choices.get(0).path("message").path("content").asText().trim();
        }

        throw new RuntimeException("Unexpected response from AI API");
    }

    private DetectionResponse parseAiResponse(String rawJson, DetectionRequest request, String providerLabel) {
        try {
            // Strip any accidental markdown formatting
            String cleanJson = rawJson.replaceAll("^```json\\s*", "").replaceAll("```$", "").trim();
            JsonNode root = objectMapper.readTree(cleanJson);

            int aiLikelihood = root.path("aiLikelihood").asInt(50);
            aiLikelihood = Math.max(5, Math.min(95, aiLikelihood));
            int humanLikelihood = 100 - aiLikelihood;

            Classification classification;
            if (aiLikelihood >= 62) {
                classification = Classification.LIKELY_AI;
            } else if (aiLikelihood <= 36) {
                classification = Classification.LIKELY_HUMAN;
            } else {
                classification = Classification.UNCERTAIN;
            }

            Confidence confidence = Confidence.HIGH;
            String confStr = root.path("confidence").asText("HIGH").toUpperCase();
            if ("LOW".equals(confStr)) confidence = Confidence.LOW;
            else if ("MEDIUM".equals(confStr)) confidence = Confidence.MEDIUM;

            String explanation = root.path("explanation").asText("Neural deep evaluation completed.");

            SupportedLanguage lang = request.getLanguage() != null && request.getLanguage() != SupportedLanguage.AUTO
                    ? request.getLanguage() : SupportedLanguage.detect(request.getText());

            Map<String, Object> metrics = new LinkedHashMap<>();
            JsonNode metricsNode = root.path("metrics");
            if (metricsNode.isObject()) {
                metricsNode.fields().forEachRemaining(entry -> metrics.put(entry.getKey(), entry.getValue().asText()));
            }

            List<Map<String, Object>> sentenceBreakdown = new ArrayList<>();
            JsonNode sentencesNode = root.path("sentenceBreakdown");
            if (sentencesNode.isArray()) {
                for (JsonNode s : sentencesNode) {
                    Map<String, Object> item = new HashMap<>();
                    item.put("text", s.path("text").asText(""));
                    item.put("aiLikelihood", s.path("aiLikelihood").asInt(aiLikelihood));
                    item.put("classification", s.path("classification").asText(classification.name()));
                    sentenceBreakdown.add(item);
                }
            }

            return new DetectionResponse(
                    aiLikelihood,
                    humanLikelihood,
                    classification,
                    confidence,
                    providerLabel,
                    lang,
                    explanation,
                    "AI detection is an estimate based on neural linguistic patterns. It is not definitive proof of authorship.",
                    metrics,
                    sentenceBreakdown
            );
        } catch (Exception e) {
            log.warn("Failed to parse AI detection JSON, falling back to heuristic: {}", e.getMessage());
            return fallbackService.analyze(request);
        }
    }

    private String buildSystemPrompt(SupportedLanguage lang) {
        String langName = (lang == SupportedLanguage.SI ? "Sinhala" : lang == SupportedLanguage.TA ? "Tamil" : "English");
        return "You are an elite, highly rigorous AI Text Detector and Linguistic Forensics specialist.\n" +
                "Evaluate the user text for AI-authorship likelihood (e.g. GPT-4, Claude, Gemini, LLaMA) vs authentic human writing in " + langName + ".\n" +
                "Analyze syntactic predictability, burstiness (sentence length variance), cliché transition density (e.g. 'delve', 'testament', 'tapestry'), and natural idioms.\n" +
                "RETURN STRICT VALID JSON in this schema:\n" +
                "{\n" +
                "  \"aiLikelihood\": <integer 0 to 100>,\n" +
                "  \"confidence\": \"HIGH\" | \"MEDIUM\" | \"LOW\",\n" +
                "  \"explanation\": \"<concise 1-2 sentence linguistic diagnostic in " + langName + ">\",\n" +
                "  \"metrics\": {\n" +
                "    \"syntacticPredictability\": \"HIGH\" | \"MEDIUM\" | \"LOW\",\n" +
                "    \"burstinessRating\": \"HIGH\" | \"MEDIUM\" | \"LOW\",\n" +
                "    \"formulaicPhrasing\": \"FREQUENT\" | \"OCCASIONAL\" | \"NONE\"\n" +
                "  },\n" +
                "  \"sentenceBreakdown\": [\n" +
                "    { \"text\": \"<exact sentence>\", \"aiLikelihood\": <0-100>, \"classification\": \"LIKELY_AI\"|\"LIKELY_HUMAN\"|\"UNCERTAIN\" }\n" +
                "  ]\n" +
                "}\n" +
                "Do NOT include markdown fences, preambles, or conversational text. Output pure JSON.";
    }
}
