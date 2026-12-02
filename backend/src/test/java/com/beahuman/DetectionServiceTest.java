package com.beahuman;

import com.beahuman.detector.HeuristicDetectionService;
import com.beahuman.dto.DetectionRequest;
import com.beahuman.dto.DetectionResponse;
import com.beahuman.model.Classification;
import com.beahuman.model.SupportedLanguage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class DetectionServiceTest {

    private HeuristicDetectionService detectionService;

    @BeforeEach
    void setUp() {
        detectionService = new HeuristicDetectionService();
    }

    @Test
    void testEnglishAiTextPattern() {
        String aiText = "Furthermore, it is crucial to delve into the rich tapestry of digital transformation. " +
                "Moreover, the system seamlessly integrates various components to foster an innovative environment. " +
                "In conclusion, this serves as a testament to modern engineering practices across the entire organization.";

        DetectionResponse response = detectionService.analyze(new DetectionRequest(aiText, SupportedLanguage.EN));

        assertNotNull(response);
        assertEquals(SupportedLanguage.EN, response.getLanguage());
        assertTrue(response.getAiLikelihood() >= 50, "Expected elevated AI likelihood for cliché-dense uniform text");
        assertNotNull(response.getExplanation());
        assertNotNull(response.getDisclaimer());
    }

    @Test
    void testSinhalaTextDetection() {
        String sinhalaText = "ශ්‍රී ලංකාවේ ඉතිහාසය වසර දහස් ගණනක් ඈතට දිව යයි. පුරාණ රජවරුන් විසින් විස්මිත වාරි කර්මාන්ත සහ වෙහෙර විහාර නිර්මාණය කරන ලදී. " +
                "අදටත් එම තාක්ෂණය ලොව පුරා විද්වතුන්ගේ දැඩි පැසසුමට ලක්වේ.";

        DetectionResponse response = detectionService.analyze(new DetectionRequest(sinhalaText, SupportedLanguage.SI));

        assertNotNull(response);
        assertEquals(SupportedLanguage.SI, response.getLanguage());
        assertNotNull(response.getDisclaimer());
        assertTrue(response.getExplanation().contains("වාක්‍ය"));
    }

    @Test
    void testTamilTextDetection() {
        String tamilText = "இலங்கையின் கலாச்சாரம் பல நூற்றாண்டுகள் பழமையானது. பண்டைய மன்னர்கள் சிறந்த பாசன அமைப்புகளையும் கோயில்களையும் கட்டினார்கள். " +
                "இன்று வரை இந்த வரலாற்றுச் சிறப்புமிக்க தொழில்நுட்பம் உலகளவில் பாராட்டப்படுகிறது.";

        DetectionResponse response = detectionService.analyze(new DetectionRequest(tamilText, SupportedLanguage.TA));

        assertNotNull(response);
        assertEquals(SupportedLanguage.TA, response.getLanguage());
        assertNotNull(response.getDisclaimer());
        assertTrue(response.getExplanation().contains("வாக்கிய"));
    }

    @Test
    void testHumanizedTextYieldsLowerAiLikelihood() {
        com.beahuman.humanizer.BasicHumanizationService humanizer = new com.beahuman.humanizer.BasicHumanizationService();
        String aiText = "Furthermore, it is crucial to delve into the rich tapestry of digital transformation. " +
                "Moreover, the system seamlessly integrates various components to foster an innovative environment. " +
                "In conclusion, this serves as a testament to modern engineering practices across the entire organization.";

        DetectionResponse before = detectionService.analyze(new DetectionRequest(aiText, SupportedLanguage.EN));
        assertTrue(before.getAiLikelihood() >= 60, "Original AI text should score high AI likelihood");

        com.beahuman.dto.HumanizationResponse humResp = humanizer.humanize(
                new com.beahuman.dto.HumanizationRequest(aiText, com.beahuman.model.HumanizationLevel.STANDARD, com.beahuman.model.WritingStyle.ACADEMIC, SupportedLanguage.EN)
        );

        DetectionResponse after = detectionService.analyze(new DetectionRequest(humResp.getHumanizedText(), SupportedLanguage.EN));
        assertTrue(after.getAiLikelihood() < before.getAiLikelihood(),
                "AI score must be lower after humanization (Before: " + before.getAiLikelihood() + "%, After: " + after.getAiLikelihood() + "%)");
    }

    @Test
    void testEmptyAndShortText() {
        DetectionResponse emptyResp = detectionService.analyze(new DetectionRequest("", SupportedLanguage.EN));
        assertEquals(Classification.LIKELY_HUMAN, emptyResp.getClassification());

        DetectionResponse shortResp = detectionService.analyze(new DetectionRequest("Hello world.", SupportedLanguage.EN));
        assertEquals(Classification.UNCERTAIN, shortResp.getClassification());
    }
}
