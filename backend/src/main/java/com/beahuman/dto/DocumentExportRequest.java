package com.beahuman.dto;

import com.beahuman.model.ExportFormat;
import com.beahuman.model.SupportedLanguage;
import jakarta.validation.constraints.NotBlank;

public class DocumentExportRequest {

    @NotBlank(message = "Text to export cannot be empty")
    private String text;

    private ExportFormat format = ExportFormat.DOCX;
    private SupportedLanguage language = SupportedLanguage.AUTO;
    private String title = "BeAHuman_Export";

    public DocumentExportRequest() {}

    public DocumentExportRequest(String text, ExportFormat format, SupportedLanguage language, String title) {
        this.text = text;
        this.format = format != null ? format : ExportFormat.DOCX;
        this.language = language != null ? language : SupportedLanguage.AUTO;
        this.title = title != null && !title.isBlank() ? title : "BeAHuman_Export";
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public ExportFormat getFormat() {
        return format;
    }

    public void setFormat(ExportFormat format) {
        this.format = format != null ? format : ExportFormat.DOCX;
    }

    public SupportedLanguage getLanguage() {
        return language;
    }

    public void setLanguage(SupportedLanguage language) {
        this.language = language != null ? language : SupportedLanguage.AUTO;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title != null && !title.isBlank() ? title : "BeAHuman_Export";
    }
}
