package com.beahuman.dto;

import com.beahuman.model.SupportedLanguage;

public class DocumentExtractionResponse {
    private String fileName;
    private String fileType;
    private String extractedText;
    private int pageCount;
    private int wordCount;
    private SupportedLanguage language;
    private String warning;

    public DocumentExtractionResponse() {}

    public DocumentExtractionResponse(String fileName, String fileType, String extractedText,
                                      int pageCount, int wordCount, SupportedLanguage language,
                                      String warning) {
        this.fileName = fileName;
        this.fileType = fileType;
        this.extractedText = extractedText;
        this.pageCount = pageCount;
        this.wordCount = wordCount;
        this.language = language;
        this.warning = warning;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public String getExtractedText() {
        return extractedText;
    }

    public void setExtractedText(String extractedText) {
        this.extractedText = extractedText;
    }

    public int getPageCount() {
        return pageCount;
    }

    public void setPageCount(int pageCount) {
        this.pageCount = pageCount;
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

    public String getWarning() {
        return warning;
    }

    public void setWarning(String warning) {
        this.warning = warning;
    }
}
