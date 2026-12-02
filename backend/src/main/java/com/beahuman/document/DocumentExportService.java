package com.beahuman.document;

import com.beahuman.dto.DocumentExportRequest;
import com.beahuman.model.ExportFormat;
import com.beahuman.model.SupportedLanguage;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.pdf.BaseFont;
import com.itextpdf.text.pdf.PdfWriter;
import org.apache.poi.xwpf.usermodel.ParagraphAlignment;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.nio.charset.StandardCharsets;

@Service
public class DocumentExportService {

    private static final Logger log = LoggerFactory.getLogger(DocumentExportService.class);

    public ResponseEntity<byte[]> export(DocumentExportRequest request) {
        String text = request.getText() != null ? request.getText() : "";
        ExportFormat format = request.getFormat() != null ? request.getFormat() : ExportFormat.DOCX;
        String rawTitle = request.getTitle() != null && !request.getTitle().isBlank()
                ? request.getTitle() : "BeAHuman_Document";
        String safeTitle = rawTitle.replaceAll("[^a-zA-Z0-9_-]", "_");

        byte[] content;
        String filename;
        MediaType mediaType;

        switch (format) {
            case TXT -> {
                content = text.getBytes(StandardCharsets.UTF_8);
                filename = safeTitle + ".txt";
                mediaType = MediaType.TEXT_PLAIN;
            }
            case DOCX -> {
                content = generateDocx(text, rawTitle, request.getLanguage());
                filename = safeTitle + ".docx";
                mediaType = MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
            }
            case PDF -> {
                content = generatePdf(text, rawTitle, request.getLanguage());
                filename = safeTitle + ".pdf";
                mediaType = MediaType.APPLICATION_PDF;
            }
            default -> throw new IllegalArgumentException("Unsupported export format: " + format);
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(mediaType);
        headers.setContentDispositionFormData("attachment", filename);
        headers.setContentLength(content.length);

        return ResponseEntity.ok()
                .headers(headers)
                .body(content);
    }

    private byte[] generateDocx(String text, String title, SupportedLanguage language) {
        try (XWPFDocument document = new XWPFDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Font family for multilingual Unicode support
            String fontFamily = "Nirmala UI";

            // Title Paragraph
            XWPFParagraph titlePara = document.createParagraph();
            titlePara.setAlignment(ParagraphAlignment.LEFT);
            titlePara.setSpacingAfter(240);

            XWPFRun titleRun = titlePara.createRun();
            titleRun.setText(title);
            titleRun.setBold(true);
            titleRun.setFontSize(18);
            titleRun.setFontFamily(fontFamily);
            titleRun.setColor("1E293B"); // Slate 800

            // Subtitle / Brand
            XWPFParagraph brandPara = document.createParagraph();
            brandPara.setSpacingAfter(400);
            XWPFRun brandRun = brandPara.createRun();
            brandRun.setText("Generated with BeAHuman — Free Multilingual AI Detector & Humanizer");
            brandRun.setItalic(true);
            brandRun.setFontSize(9);
            brandRun.setFontFamily(fontFamily);
            brandRun.setColor("64748B"); // Slate 500

            // Body Paragraphs
            String[] paragraphs = text.split("(\\r?\\n){2,}");
            for (String paraText : paragraphs) {
                String clean = paraText.trim();
                if (clean.isEmpty()) continue;

                XWPFParagraph p = document.createParagraph();
                p.setSpacingAfter(200);
                p.setSpacingBetween(1.2);

                XWPFRun run = p.createRun();
                run.setText(clean);
                run.setFontSize(11);
                run.setFontFamily(fontFamily);
                run.setColor("334155"); // Slate 700
            }

            document.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            log.error("Failed to generate DOCX document: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate Word document: " + e.getMessage());
        }
    }

    private byte[] generatePdf(String text, String title, SupportedLanguage language) {
        Document document = new Document(PageSize.A4, 50, 50, 50, 50);
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfWriter.getInstance(document, out);
            document.open();

            // Font loading strategy for Windows & Linux
            BaseFont unicodeBaseFont = loadUnicodeFont();

            Font titleFont = new Font(unicodeBaseFont, 18, Font.BOLD, new BaseColor(30, 41, 59));
            Font subtitleFont = new Font(unicodeBaseFont, 9, Font.ITALIC, new BaseColor(100, 116, 139));
            Font bodyFont = new Font(unicodeBaseFont, 10.5f, Font.NORMAL, new BaseColor(51, 65, 85));

            // Title
            Paragraph titlePara = new Paragraph(title, titleFont);
            titlePara.setSpacingAfter(6);
            document.add(titlePara);

            // Subtitle
            Paragraph subPara = new Paragraph("BeAHuman — Make Your Words Feel Human", subtitleFont);
            subPara.setSpacingAfter(20);
            document.add(subPara);

            // Body Paragraphs
            String[] paragraphs = text.split("(\\r?\\n){2,}");
            for (String paraText : paragraphs) {
                String clean = paraText.trim();
                if (clean.isEmpty()) continue;

                Paragraph p = new Paragraph(clean, bodyFont);
                p.setLeading(16f);
                p.setSpacingAfter(12);
                document.add(p);
            }

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            log.error("Failed to generate PDF document: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate PDF document: " + e.getMessage());
        }
    }

    private BaseFont loadUnicodeFont() {
        // Preferred candidate font paths supporting Unicode Sinhala and Tamil
        String[] candidatePaths = {
                "C:/Windows/Fonts/Nirmala.ttc,0",
                "C:/Windows/Fonts/segoeui.ttf",
                "C:/Windows/Fonts/arial.ttf",
                "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
                "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc,0"
        };

        for (String path : candidatePaths) {
            String checkPath = path.contains(",") ? path.substring(0, path.indexOf(',')) : path;
            File f = new File(checkPath);
            if (f.exists() && f.canRead()) {
                try {
                    log.info("Loading Unicode font for PDF export from: {}", path);
                    return BaseFont.createFont(path, BaseFont.IDENTITY_H, BaseFont.EMBEDDED);
                } catch (Exception e) {
                    log.debug("Font load failed for {}: {}", path, e.getMessage());
                }
            }
        }

        // Fallback to standard Helvetica if no font file is found
        try {
            log.warn("No custom Unicode font found. Falling back to standard Helvetica.");
            return BaseFont.createFont(BaseFont.HELVETICA, BaseFont.WINANSI, BaseFont.NOT_EMBEDDED);
        } catch (Exception e) {
            throw new RuntimeException("Failed to initialize PDF base font: " + e.getMessage());
        }
    }
}
