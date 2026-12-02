package com.beahuman.controller;

import com.beahuman.document.DocumentExportService;
import com.beahuman.document.DocumentProcessingService;
import com.beahuman.dto.DocumentExportRequest;
import com.beahuman.dto.DocumentExtractionResponse;
import com.beahuman.dto.HumanizationRequest;
import com.beahuman.dto.HumanizationResponse;
import com.beahuman.humanizer.HumanizationEngineFactory;
import com.beahuman.humanizer.HumanizationService;
import com.beahuman.model.HumanizationLevel;
import com.beahuman.model.SupportedLanguage;
import com.beahuman.model.WritingStyle;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentProcessingService documentProcessingService;
    private final DocumentExportService documentExportService;
    private final HumanizationEngineFactory engineFactory;

    public DocumentController(DocumentProcessingService documentProcessingService,
                              DocumentExportService documentExportService,
                              HumanizationEngineFactory engineFactory) {
        this.documentProcessingService = documentProcessingService;
        this.documentExportService = documentExportService;
        this.engineFactory = engineFactory;
    }

    @PostMapping(value = "/extract", consumes = "multipart/form-data")
    public ResponseEntity<DocumentExtractionResponse> extractText(@RequestParam("file") MultipartFile file) {
        DocumentExtractionResponse response = documentProcessingService.extractText(file);
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/humanize", consumes = "multipart/form-data")
    public ResponseEntity<HumanizationResponse> humanizeDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "level", defaultValue = "STANDARD") HumanizationLevel level,
            @RequestParam(value = "style", defaultValue = "ACADEMIC") WritingStyle style,
            @RequestParam(value = "language", defaultValue = "AUTO") SupportedLanguage language) {

        DocumentExtractionResponse extracted = documentProcessingService.extractText(file);
        HumanizationRequest humanizeReq = new HumanizationRequest(
                extracted.getExtractedText(), level, style,
                language != SupportedLanguage.AUTO ? language : extracted.getLanguage()
        );

        HumanizationService engine = engineFactory.getEngine();
        HumanizationResponse response = engine.humanize(humanizeReq);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/export")
    public ResponseEntity<byte[]> exportDocument(@Valid @RequestBody DocumentExportRequest request) {
        return documentExportService.export(request);
    }
}
