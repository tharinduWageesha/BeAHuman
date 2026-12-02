package com.beahuman.document;

import com.beahuman.dto.DocumentExtractionResponse;
import com.beahuman.model.SupportedLanguage;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
public class DocumentProcessingService {

    private static final Logger log = LoggerFactory.getLogger(DocumentProcessingService.class);
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    public DocumentExtractionResponse extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("No file was uploaded or the uploaded file is empty.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds 10 MB limit.");
        }

        String originalName = file.getOriginalFilename();
        if (originalName == null) originalName = "uploaded_file";

        String ext = getFileExtension(originalName).toLowerCase();
        String contentType = file.getContentType();

        log.info("Processing file: {}, size: {}, contentType: {}", originalName, file.getSize(), contentType);

        return switch (ext) {
            case "pdf" -> extractFromPdf(file, originalName);
            case "docx" -> extractFromDocx(file, originalName);
            case "txt" -> extractFromTxt(file, originalName);
            default -> throw new IllegalArgumentException(
                    "Unsupported file format: '" + ext + "'. Supported formats are: PDF, DOCX, TXT."
            );
        };
    }

    private DocumentExtractionResponse extractFromPdf(MultipartFile file, String fileName) {
        try (InputStream is = file.getInputStream();
             PDDocument document = PDDocument.load(is)) {

            int pageCount = document.getNumberOfPages();
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String text = stripper.getText(document);

            String warning = null;
            if (text == null || text.trim().isEmpty()) {
                warning = "This PDF appears to contain scanned pages. OCR is not currently supported.";
                text = "";
            } else {
                text = text.trim();
            }

            int words = countWords(text);
            SupportedLanguage language = SupportedLanguage.detect(text);

            return new DocumentExtractionResponse(
                    fileName, "PDF", text, pageCount, words, language, warning
            );
        } catch (Exception e) {
            log.error("Failed to extract text from PDF: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to read PDF document: " + e.getMessage());
        }
    }

    private DocumentExtractionResponse extractFromDocx(MultipartFile file, String fileName) {
        try (InputStream is = file.getInputStream();
             XWPFDocument document = new XWPFDocument(is)) {

            StringBuilder sb = new StringBuilder();

            // Extract paragraphs
            List<XWPFParagraph> paragraphs = document.getParagraphs();
            for (XWPFParagraph p : paragraphs) {
                String text = p.getText();
                if (text != null && !text.isBlank()) {
                    sb.append(text).append("\n\n");
                }
            }

            // Extract tables
            List<XWPFTable> tables = document.getTables();
            for (XWPFTable table : tables) {
                for (XWPFTableRow row : table.getRows()) {
                    for (XWPFTableCell cell : row.getTableCells()) {
                        String cellText = cell.getText();
                        if (cellText != null && !cellText.isBlank()) {
                            sb.append(cellText.trim()).append(" | ");
                        }
                    }
                    sb.append("\n");
                }
                sb.append("\n");
            }

            String fullText = sb.toString().trim();
            int words = countWords(fullText);
            SupportedLanguage language = SupportedLanguage.detect(fullText);

            return new DocumentExtractionResponse(
                    fileName, "DOCX", fullText, 1, words, language, null
            );
        } catch (Exception e) {
            log.error("Failed to extract text from DOCX: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to read Microsoft Word (.docx) document: " + e.getMessage());
        }
    }

    private DocumentExtractionResponse extractFromTxt(MultipartFile file, String fileName) {
        try {
            byte[] bytes = file.getBytes();
            String content = new String(bytes, StandardCharsets.UTF_8).trim();
            int words = countWords(content);
            SupportedLanguage language = SupportedLanguage.detect(content);

            return new DocumentExtractionResponse(
                    fileName, "TXT", content, 1, words, language, null
            );
        } catch (Exception e) {
            log.error("Failed to extract text from TXT: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to read text file: " + e.getMessage());
        }
    }

    private String getFileExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        return dot > 0 ? filename.substring(dot + 1) : "";
    }

    private int countWords(String text) {
        if (text == null || text.isBlank()) return 0;
        return text.trim().split("\\s+").length;
    }
}
