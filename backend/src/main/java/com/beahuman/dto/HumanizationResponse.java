package com.beahuman.dto;

import com.beahuman.model.HumanizationLevel;
import com.beahuman.model.SupportedLanguage;
import com.beahuman.model.WritingStyle;

public class HumanizationResponse {
    private String originalText;
    private String humanizedText;
    private int wordCount;
    private SupportedLanguage language;
    private HumanizationLevel level;
    private WritingStyle style;
    private String engineUsed;
    private String note;

    public HumanizationResponse() {}

    public HumanizationResponse(String originalText, String humanizedText, int wordCount,
                                SupportedLanguage language, HumanizationLevel level,
                                WritingStyle style, String engineUsed, String note) {
        this.originalText = originalText;
        this.humanizedText = humanizedText;
        this.wordCount = wordCount;
        this.language = language;
        this.level = level;
        this.style = style;
        this.engineUsed = engineUsed;
        this.note = note;
    }

    public String getOriginalText() {
        return originalText;
    }

    public void setOriginalText(String originalText) {
        this.originalText = originalText;
    }

    public String getHumanizedText() {
        return humanizedText;
    }

    public void setHumanizedText(String humanizedText) {
        this.humanizedText = humanizedText;
    }

    public int getWordCount() {
        return wordCount;
    }

    public void setWordCount(int wordCount) {
        this.wordCount = wordCount;
    }

    public SupportedLanguage getLanguage() {
        return language;
    }

    public void setLanguage(SupportedLanguage language) {
        this.language = language;
    }

    public HumanizationLevel getLevel() {
        return level;
    }

    public void setLevel(HumanizationLevel level) {
        this.level = level;
    }

    public WritingStyle getStyle() {
        return style;
    }

    public void setStyle(WritingStyle style) {
        this.style = style;
    }

    public String getEngineUsed() {
        return engineUsed;
    }

    public void setEngineUsed(String engineUsed) {
        this.engineUsed = engineUsed;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
