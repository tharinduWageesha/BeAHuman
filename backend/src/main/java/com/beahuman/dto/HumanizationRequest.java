package com.beahuman.dto;

import com.beahuman.model.HumanizationLevel;
import com.beahuman.model.SupportedLanguage;
import com.beahuman.model.WritingStyle;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class HumanizationRequest {

    @NotBlank(message = "Text to humanize cannot be empty")
    @Size(max = 100000, message = "Text exceeds maximum supported size (100,000 characters)")
    private String text;

    private HumanizationLevel level = HumanizationLevel.STANDARD;
    private WritingStyle style = WritingStyle.ACADEMIC;
    private SupportedLanguage language = SupportedLanguage.AUTO;

    // Optional user-supplied AI configuration for on-demand Neural humanization
    private String apiKey;
    private String apiProvider; // "gemini", "openai", "groq", "ollama", "auto"
    private String model;

    public HumanizationRequest() {}

    public HumanizationRequest(String text, HumanizationLevel level, WritingStyle style, SupportedLanguage language) {
        this.text = text;
        this.level = level != null ? level : HumanizationLevel.STANDARD;
        this.style = style != null ? style : WritingStyle.ACADEMIC;
        this.language = language != null ? language : SupportedLanguage.AUTO;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public HumanizationLevel getLevel() {
        return level;
    }

    public void setLevel(HumanizationLevel level) {
        this.level = level != null ? level : HumanizationLevel.STANDARD;
    }

    public WritingStyle getStyle() {
        return style;
    }

    public void setStyle(WritingStyle style) {
        this.style = style != null ? style : WritingStyle.ACADEMIC;
    }

    public SupportedLanguage getLanguage() {
        return language;
    }

    public void setLanguage(SupportedLanguage language) {
        this.language = language != null ? language : SupportedLanguage.AUTO;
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
