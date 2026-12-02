package com.beahuman;

import com.beahuman.dto.HumanizationRequest;
import com.beahuman.dto.HumanizationResponse;
import com.beahuman.humanizer.BasicHumanizationService;
import com.beahuman.model.HumanizationLevel;
import com.beahuman.model.SupportedLanguage;
import com.beahuman.model.WritingStyle;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class HumanizationServiceTest {

    private BasicHumanizationService humanizer;

    @BeforeEach
    void setUp() {
        humanizer = new BasicHumanizationService();
    }

    @Test
    void testEnglishHumanizationPreservesFactsAndRemovesCliches() {
        String input = "Furthermore, in order to delve into the matter on March 15, 2024, Dr. Silva utilized 500 samples. " +
                "This serves as a testament to the breakthrough findings.";

        HumanizationResponse response = humanizer.humanize(
                new HumanizationRequest(input, HumanizationLevel.STANDARD, WritingStyle.ACADEMIC, SupportedLanguage.EN)
        );

        assertNotNull(response);
        String output = response.getHumanizedText();

        // Check that cliches are replaced
        assertFalse(output.contains("delve into"), "Cliche 'delve into' should be replaced");
        assertFalse(output.contains("in order to"), "Phrase 'in order to' should be shortened");

        // Check that facts, dates, names, and numbers are strictly preserved!
        assertTrue(output.contains("March 15, 2024"), "Dates must be preserved");
        assertTrue(output.contains("Dr. Silva"), "Names must be preserved");
        assertTrue(output.contains("500"), "Numbers must be preserved");

        // The output must not be identical to the input!
        assertNotEquals(input.trim(), output.trim(), "Output must be substantially refined and different from input");
    }

    @Test
    void testAdvancedConversationalStyleModulation() {
        String input = "It is important to remember that they are looking for solutions. " +
                "The organization utilizes modern tools. The team demonstrates high productivity.";

        HumanizationResponse response = humanizer.humanize(
                new HumanizationRequest(input, HumanizationLevel.ADVANCED, WritingStyle.CONVERSATIONAL, SupportedLanguage.EN)
        );

        assertNotNull(response);
        String output = response.getHumanizedText();
        assertNotEquals(input.trim(), output.trim());
        assertTrue(output.contains("they're") || output.contains("applies") || output.contains("shows") || output.contains("leverages"));
    }

    @Test
    void testSinhalaHumanization() {
        String input = "විශේෂයෙන්ම සඳහන් කළ යුතු වන්නේ, මෙම පර්යේෂණය සඳහා නවීන තාක්ෂණය භාවිතා කරනු ලබයි.";
        HumanizationResponse response = humanizer.humanize(
                new HumanizationRequest(input, HumanizationLevel.STANDARD, WritingStyle.PROFESSIONAL, SupportedLanguage.SI)
        );

        assertNotNull(response);
        assertEquals(SupportedLanguage.SI, response.getLanguage());
        assertNotNull(response.getHumanizedText());
        assertNotEquals(input.trim(), response.getHumanizedText().trim(), "Sinhala text must be noticeably enhanced");
    }

    @Test
    void testTamilHumanization() {
        String input = "குறிப்பிடத்தக்க வகையில், இந்த திட்டத்திற்காக நவீன முறைகள் பயன்படுத்தப்படுகிறது.";
        HumanizationResponse response = humanizer.humanize(
                new HumanizationRequest(input, HumanizationLevel.STANDARD, WritingStyle.PROFESSIONAL, SupportedLanguage.TA)
        );

        assertNotNull(response);
        assertEquals(SupportedLanguage.TA, response.getLanguage());
        assertNotNull(response.getHumanizedText());
        assertNotEquals(input.trim(), response.getHumanizedText().trim(), "Tamil text must be noticeably enhanced");
    }
}
