package com.beahuman.dto;

import com.beahuman.model.SupportedLanguage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class DetectionRequest {

    @NotBlank(message = "Text to analyze cannot be empty")
    @Size(max = 100000, message = "Text exceeds maximum supported size (100,000 characters)")
    private String text;

    private SupportedLanguage language = SupportedLanguage.AUTO;

    // Optional engine selection & neural credentials
    private String engine; // "offline" | "neural"
    private String apiKey;
    private String apiProvider; // "gemini", "groq", "openai", "auto"
    private String model;

    public DetectionRequest() {}

    public DetectionRequest(String text, SupportedLanguage language) {
        this.text = text;
        this.language = language != null ? language : SupportedLanguage.AUTO;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public SupportedLanguage getLanguage() {
        return language;
    }

    public void setLanguage(SupportedLanguage language) {
        this.language = language != null ? language : SupportedLanguage.AUTO;
    }

    public String getEngine() {
        return engine;
    }

    public void setEngine(String engine) {
        this.engine = engine;
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getApiProvider() {
        return apiProvider;
    }

    public void setApiProvider(String apiProvider) {
        this.apiProvider = apiProvider;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }
}
