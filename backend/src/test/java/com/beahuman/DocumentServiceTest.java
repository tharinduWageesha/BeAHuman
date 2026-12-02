package com.beahuman;

import com.beahuman.document.DocumentExportService;
import com.beahuman.dto.DocumentExportRequest;
import com.beahuman.model.ExportFormat;
import com.beahuman.model.SupportedLanguage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;

public class DocumentServiceTest {

    private DocumentExportService exportService;

    @BeforeEach
    void setUp() {
        exportService = new DocumentExportService();
    }

    @Test
    void testExportTxt() {
        String content = "Hello world. Testing BeAHuman TXT export.";
        ResponseEntity<byte[]> response = exportService.export(
                new DocumentExportRequest(content, ExportFormat.TXT, SupportedLanguage.EN, "SampleDoc")
        );

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody().length > 0);
        assertEquals("text/plain", response.getHeaders().getContentType().toString());
    }

    @Test
    void testExportDocxWithSinhalaAndTamil() {
        String content = "Multilingual test:\n\nEnglish text here.\n\nසිංහල අකුරු නිවැරදිව දිස්වේ.\n\nதமிழ் உரை தெளிவாக உள்ளது.";
        ResponseEntity<byte[]> response = exportService.export(
                new DocumentExportRequest(content, ExportFormat.DOCX, SupportedLanguage.AUTO, "MultilingualTest")
        );

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody().length > 1000, "DOCX file should contain valid ZIP/XML structure");
    }

    @Test
    void testExportPdfWithSinhalaAndTamil() {
        String content = "Multilingual PDF test:\n\nTesting Sinhala: පෙළ මානවකරණය.\n\nTesting Tamil: உரையை மனிதமயமாக்கவும்.";
        ResponseEntity<byte[]> response = exportService.export(
                new DocumentExportRequest(content, ExportFormat.PDF, SupportedLanguage.AUTO, "MultilingualPdf")
        );

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody().length > 500, "PDF should be generated");
        assertEquals("application/pdf", response.getHeaders().getContentType().toString());
    }
}
