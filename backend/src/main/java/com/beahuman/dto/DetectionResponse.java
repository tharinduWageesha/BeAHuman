package com.beahuman.dto;

import com.beahuman.model.Classification;
import com.beahuman.model.Confidence;
import com.beahuman.model.SupportedLanguage;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class DetectionResponse {
    private int aiLikelihood;
    private int humanLikelihood;
    private Classification classification;
    private Confidence confidence;
    private String method;
    private SupportedLanguage language;
    private String explanation;
    private String disclaimer;
    private Map<String, Object> metrics;
    private List<Map<String, Object>> sentenceBreakdown = new ArrayList<>();

    public DetectionResponse() {}

    public DetectionResponse(int aiLikelihood, int humanLikelihood, Classification classification,
                             Confidence confidence, String method, SupportedLanguage language,
                             String explanation, String disclaimer, Map<String, Object> metrics) {
        this.aiLikelihood = aiLikelihood;
        this.humanLikelihood = humanLikelihood;
        this.classification = classification;
        this.confidence = confidence;
        this.method = method;
        this.language = language;
        this.explanation = explanation;
        this.disclaimer = disclaimer;
        this.metrics = metrics;
        this.sentenceBreakdown = new ArrayList<>();
    }

    public DetectionResponse(int aiLikelihood, int humanLikelihood, Classification classification,
                             Confidence confidence, String method, SupportedLanguage language,
                             String explanation, String disclaimer, Map<String, Object> metrics,
                             List<Map<String, Object>> sentenceBreakdown) {
        this.aiLikelihood = aiLikelihood;
        this.humanLikelihood = humanLikelihood;
        this.classification = classification;
        this.confidence = confidence;
        this.method = method;
        this.language = language;
        this.explanation = explanation;
        this.disclaimer = disclaimer;
        this.metrics = metrics;
        this.sentenceBreakdown = sentenceBreakdown != null ? sentenceBreakdown : new ArrayList<>();
    }

    public int getAiLikelihood() {
        return aiLikelihood;
    }

    public void setAiLikelihood(int aiLikelihood) {
        this.aiLikelihood = aiLikelihood;
    }

    public int getHumanLikelihood() {
        return humanLikelihood;
    }

    public void setHumanLikelihood(int humanLikelihood) {
        this.humanLikelihood = humanLikelihood;
    }

    public Classification getClassification() {
        return classification;
    }

    public void setClassification(Classification classification) {
        this.classification = classification;
    }

    public Confidence getConfidence() {
        return confidence;
    }

    public void setConfidence(Confidence confidence) {
        this.confidence = confidence;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public SupportedLanguage getLanguage() {
        return language;
    }

    public void setLanguage(SupportedLanguage language) {
        this.language = language;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public String getDisclaimer() {
        return disclaimer;
    }

    public void setDisclaimer(String disclaimer) {
        this.disclaimer = disclaimer;
    }

    public Map<String, Object> getMetrics() {
        return metrics;
    }

    public void setMetrics(Map<String, Object> metrics) {
        this.metrics = metrics;
    }

    public List<Map<String, Object>> getSentenceBreakdown() {
        return sentenceBreakdown;
    }

    public void setSentenceBreakdown(List<Map<String, Object>> sentenceBreakdown) {
        this.sentenceBreakdown = sentenceBreakdown != null ? sentenceBreakdown : new ArrayList<>();
    }
}
