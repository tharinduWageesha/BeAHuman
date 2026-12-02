package com.beahuman.detector;

import com.beahuman.dto.DetectionRequest;
import com.beahuman.dto.DetectionResponse;
import com.beahuman.model.Classification;
import com.beahuman.model.Confidence;
import com.beahuman.model.SupportedLanguage;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service("heuristicDetectionService")
public class HeuristicDetectionService implements DetectionService {

    private static final String DISCLAIMER_EN =
            "AI detection is an estimate based on linguistic entropy and pattern analysis. Human-written text may occasionally exhibit uniform patterns, and AI text can be rewritten to reduce robotic cadence.";
    private static final String DISCLAIMER_SI =
            "AI අනාවරණය කිරීම භාෂාමය එන්ට්‍රොපිය සහ රටා විශ්ලේෂණය මත පදනම් වූ ඇස්තමේන්තුවක් පමණි. මිනිසුන්ගේ ඇතැම් ලිවීම්ද ඒකාකාරී විය හැකි අතර, AI පෙළද වෙනස් කළ හැක.";
    private static final String DISCLAIMER_TA =
            "AI கண்டறிதல் என்பது மொழி என்ட்ரோபி மற்றும் வடிவ பகுப்பாய்வின் அடிப்படையிலான மதிப்பீடாகும். மனித எழுத்தும் சில நேரங்களில் ஒரே மாதிரியான போக்கைக் கொண்டிருக்கலாம்.";

    // Comprehensive AI Clichés & Formulas (English)
    private static final List<String> HIGH_CONFIDENCE_AI_PATTERNS_EN = List.of(
            "delve into", "delves into", "delving into",
            "rich tapestry", "tapestry of",
            "testament to", "serves as a testament", "stands as a testament",
            "pivotal role", "plays a pivotal role", "plays a crucial role",
            "seamlessly integrates", "seamlessly blends", "seamlessly",
            "it is important to remember that", "it is worth noting that", "it is crucial to note",
            "in today's digital age", "in today's fast-paced world", "in today's interconnected world", "in today's world",
            "fosters an environment", "foster an environment",
            "beacon of", "multifaceted approach", "a plethora of",
            "embark on a journey", "shed light on", "sheds light on",
            "furthermore", "moreover", "in conclusion", "in summary",
            "not only", "holistic approach", "navigating the complexities",
            "underscores the importance", "vital cog", "ever-evolving landscape",
            "paving the way", "cornerstone of", "harness the power of",
            "leverage the power of", "deep dive into", "game-changer",
            "unparalleled", "paramount importance", "realm of possibilities",
            "at the forefront of", "fostering a culture of"
    );

    // Comprehensive AI Clichés & Formulas (Sinhala)
    private static final List<String> HIGH_CONFIDENCE_AI_PATTERNS_SI = List.of(
            "විශේෂයෙන්ම සඳහන් කළ යුතු වන්නේ",
            "අවසාන වශයෙන් කිව හැක්කේ",
            "අත්‍යවශ්‍ය සාධකයක් බවට පත්ව ඇත",
            "වැදගත් කාර්යභාරයක් ඉටු කරනු ලබයි",
            "වැදගත් කාර්යභාරයක් ඉටු කරයි",
            "සුවිශේෂී දායකත්වයක් සපයනු ලැබේ",
            "නිරීක්ෂණය කළ හැක",
            "ක්‍රියාත්මක කරනු ලබයි",
            "භාවිතා කරනු ලබයි",
            "මූලික වශයෙන් සලකා බලන කල",
            "සාක්ෂි දරයි",
            "තහවුරු කරයි",
            "වැඩිදියුණු කිරීම සඳහා",
            "ඉඩකඩ සලසා දෙයි",
            "ප්‍රමුඛ මෙහෙවරක් ඉටු කරයි"
    );

    // Comprehensive AI Clichés & Formulas (Tamil)
    private static final List<String> HIGH_CONFIDENCE_AI_PATTERNS_TA = List.of(
            "குறிப்பிடத்தக்க வகையில்",
            "முடிவாக கூறின்",
            "இன்றியமையாத ஒன்றாக கருதப்படுகிறது",
            "முக்கிய பங்கு வகிக்கிறது",
            "பயன்படுத்தப்படுகிறது",
            "செயல்படுத்தப்படுகிறது",
            "கவனிக்கப்பட வேண்டியது யாதெனில்",
            "முன்னெடுக்கப்படுகிறது",
            "சான்றாக அமைகிறது",
            "வழிகோலுகிறது",
            "வளப்படுத்துவதற்கு ஏதுவாக"
    );

    // Human authenticity markers (English contractions, informal discourse, authentic punctuation)
    private static final List<String> HUMAN_SIGNALS_EN = List.of(
            "don't", "can't", "won't", "it's", "they're", "we're", "that's", "there's",
            "i'm", "you're", "i've", "we've", "didn't", "couldn't", "shouldn't", "wasn't",
            "honestly", "actually", "frankly", "well,", "you know,", "in reality"
    );

    private static final Pattern SENTENCE_SPLIT_REGEX = Pattern.compile("(?<=[.!?\\u0DF4])\\s+");

    @Override
    public DetectionResponse analyze(DetectionRequest request) {
        String rawText = request.getText() != null ? request.getText().trim() : "";
        SupportedLanguage language = request.getLanguage();
        if (language == null || language == SupportedLanguage.AUTO) {
            language = SupportedLanguage.detect(rawText);
        }

        if (rawText.isBlank()) {
            return new DetectionResponse(0, 100, Classification.LIKELY_HUMAN, Confidence.LOW,
                    "Enhanced Linguistic & Entropy Engine", language,
                    "No text provided for analysis.", getDisclaimer(language), Map.of(), List.of());
        }

        // Tokenize into sentences and words
        String[] rawSentences = SENTENCE_SPLIT_REGEX.split(rawText);
        List<String> validSentences = new ArrayList<>();
        List<Integer> sentenceLengths = new ArrayList<>();
        int totalWords = 0;
        Map<String, Integer> wordFrequency = new HashMap<>();

        for (String sentence : rawSentences) {
            String trimmed = sentence.trim();
            if (trimmed.isEmpty()) continue;
            validSentences.add(trimmed);

            String[] words = trimmed.split("\\s+");
            int validWordCount = 0;
            for (String w : words) {
                String cleanWord = w.replaceAll("^\\p{Punct}+|\\p{Punct}+$", "").toLowerCase().trim();
                if (!cleanWord.isEmpty()) {
                    validWordCount++;
                    wordFrequency.put(cleanWord, wordFrequency.getOrDefault(cleanWord, 0) + 1);
                }
            }
            if (validWordCount > 0) {
                sentenceLengths.add(validWordCount);
                totalWords += validWordCount;
            }
        }

        int sentenceCount = sentenceLengths.size();

        // Short text threshold
        if (totalWords < 15) {
            return new DetectionResponse(
                    40, 60, Classification.UNCERTAIN, Confidence.LOW,
                    "Enhanced Linguistic & Entropy Engine", language,
                    "Text is too brief for confident linguistic entropy analysis. Provide at least 25 words for comprehensive metrics.",
                    getDisclaimer(language),
                    Map.of("wordCount", totalWords, "sentenceCount", sentenceCount),
                    List.of()
            );
        }

        // 1. Average Sentence Length
        double avgSentenceLength = (double) totalWords / Math.max(1, sentenceCount);

        // 2. Sentence Length Variation (Coefficient of Variation CV)
        double varianceSum = 0;
        for (int len : sentenceLengths) {
            varianceSum += Math.pow(len - avgSentenceLength, 2);
        }
        double stdDev = Math.sqrt(varianceSum / Math.max(1, sentenceCount));
        double cv = avgSentenceLength > 0 ? (stdDev / avgSentenceLength) : 0;

        // 3. Sentence Burstiness (delta between consecutive sentences)
        double burstiness = 0;
        if (sentenceCount > 1) {
            double totalDiff = 0;
            for (int i = 1; i < sentenceLengths.size(); i++) {
                totalDiff += Math.abs(sentenceLengths.get(i) - sentenceLengths.get(i - 1));
            }
            burstiness = totalDiff / (sentenceCount - 1);
        }

        // 4. Vocabulary Diversity & Shannon Entropy
        int uniqueWords = wordFrequency.size();
        double rootTTR = uniqueWords / Math.sqrt(totalWords);

        double shannonEntropy = 0.0;
        for (int freq : wordFrequency.values()) {
            double p = (double) freq / totalWords;
            shannonEntropy -= p * (Math.log(p) / Math.log(2));
        }
        double normalizedEntropy = (uniqueWords > 1) ? shannonEntropy / (Math.log(uniqueWords) / Math.log(2)) : 0;

        // 5. High-confidence AI Cliché Counting
        List<String> aiClichés = switch (language) {
            case SI -> HIGH_CONFIDENCE_AI_PATTERNS_SI;
            case TA -> HIGH_CONFIDENCE_AI_PATTERNS_TA;
            default -> HIGH_CONFIDENCE_AI_PATTERNS_EN;
        };

        int clichéHits = 0;
        String lowerText = rawText.toLowerCase();
        for (String cliché : aiClichés) {
            if (lowerText.contains(cliché.toLowerCase())) {
                clichéHits++;
            }
        }

        // 6. Human Authenticity Signals Counting
        int humanSignalHits = 0;
        if (language == SupportedLanguage.EN) {
            for (String sig : HUMAN_SIGNALS_EN) {
                if (lowerText.contains(sig)) {
                    humanSignalHits++;
                }
            }
        }
        if (rawText.contains("?") || rawText.contains("!") || rawText.contains("—") || rawText.contains("-")) {
            humanSignalHits += 2;
        }

        // 7. Repetitive Monotonous Sentence Openers
        int repeatedOpenerCount = 0;
        String prevOpener = "";
        for (String s : validSentences) {
            String[] words = s.split("\\s+");
            if (words.length > 0) {
                String op = words[0].toLowerCase();
                if (op.equals(prevOpener)) {
                    repeatedOpenerCount++;
                }
                prevOpener = op;
            }
        }

        // ===================================================================
        // Multi-Factor Calibrated Scoring Model
        // Base score: 18.0 (Neutral human baseline)
        // Truly human text: 10% - 28% AI
        // Typical AI text: 68% - 92% AI
        // ===================================================================
        double aiScore = 18.0;

        // Effect 1: Cliché Density
        if (clichéHits > 0) {
            aiScore += Math.min(46, clichéHits * 15.0);
        }

        // Effect 2: Sentence Length Uniformity (CV)
        if (sentenceCount >= 2) {
            if (cv < 0.20) {
                aiScore += 26.0;
            } else if (cv < 0.30) {
                aiScore += 16.0;
            } else if (cv > 0.55) {
                aiScore -= 14.0;
            } else if (cv > 0.42) {
                aiScore -= 8.0;
            }
        }

        // Effect 3: Burstiness
        if (sentenceCount >= 3) {
            if (burstiness < 2.5) {
                aiScore += 16.0;
            } else if (burstiness < 4.0) {
                aiScore += 6.0;
            } else if (burstiness > 7.5) {
                aiScore -= 16.0;
            } else if (burstiness > 5.5) {
                aiScore -= 8.0;
            }
        }

        // Effect 4: Human Signals
        if (humanSignalHits > 0) {
            aiScore -= Math.min(18, humanSignalHits * 3.5);
        }

        // Effect 5: Repetitive Sentence Starters
        if (repeatedOpenerCount >= 2) {
            aiScore += 10.0;
        }

        // Effect 6: Shannon Entropy Modulation
        // Extremely uniform token distribution across synthetic text adds slight penalty
        if (normalizedEntropy > 0.94 && sentenceCount >= 3 && cv < 0.28) {
            aiScore += 8.0;
        }

        // Effect 7: Extreme short or punchy sentence presence
        boolean hasPunchySentence = sentenceLengths.stream().anyMatch(len -> len <= 6);
        boolean hasComplexSentence = sentenceLengths.stream().anyMatch(len -> len >= 28);
        if (hasPunchySentence && hasComplexSentence && sentenceCount >= 3) {
            aiScore -= 10.0;
        }

        int finalAiLikelihood = (int) Math.round(Math.max(6, Math.min(94, aiScore)));
        int finalHumanLikelihood = 100 - finalAiLikelihood;

        Classification classification;
        if (finalAiLikelihood >= 62) {
            classification = Classification.LIKELY_AI;
        } else if (finalAiLikelihood <= 36) {
            classification = Classification.LIKELY_HUMAN;
        } else {
            classification = Classification.UNCERTAIN;
        }

        Confidence confidence;
        if (totalWords < 40) {
            confidence = Confidence.LOW;
        } else if (totalWords < 100 || classification == Classification.UNCERTAIN) {
            confidence = Confidence.MEDIUM;
        } else {
            confidence = Confidence.HIGH;
        }

        String explanation = buildExplanation(language, classification, cv, burstiness, clichéHits, humanSignalHits);

        // Per-Sentence Detailed Breakdown
        List<Map<String, Object>> sentenceBreakdown = new ArrayList<>();
        for (int i = 0; i < validSentences.size(); i++) {
            String sent = validSentences.get(i);
            int len = (i < sentenceLengths.size()) ? sentenceLengths.get(i) : sent.split("\\s+").length;
            int sentClichés = 0;
            for (String c : aiClichés) {
                if (sent.toLowerCase().contains(c.toLowerCase())) {
                    sentClichés++;
                }
            }

            int sentAiScore = (int) Math.round(finalAiLikelihood);
            if (sentClichés > 0) {
                sentAiScore = Math.min(96, sentAiScore + (sentClichés * 25));
            } else if (len <= 7 || sent.contains("?") || sent.contains("!") || sent.contains("—")) {
                sentAiScore = Math.max(10, sentAiScore - 25);
            }

            Classification sentClass = (sentAiScore >= 62) ? Classification.LIKELY_AI
                    : (sentAiScore <= 36) ? Classification.LIKELY_HUMAN : Classification.UNCERTAIN;

            Map<String, Object> sentMap = new LinkedHashMap<>();
            sentMap.put("index", i);
            sentMap.put("text", sent);
            sentMap.put("wordCount", len);
            sentMap.put("aiLikelihood", sentAiScore);
            sentMap.put("classification", sentClass.name());
            sentMap.put("clichéCount", sentClichés);
            sentenceBreakdown.add(sentMap);
        }

        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("wordCount", totalWords);
        metrics.put("sentenceCount", sentenceCount);
        metrics.put("avgSentenceLength", Math.round(avgSentenceLength * 10.0) / 10.0);
        metrics.put("sentenceVariationCV", Math.round(cv * 100.0) / 100.0);
        metrics.put("burstinessScore", Math.round(burstiness * 10.0) / 10.0);
        metrics.put("vocabularyDiversity", Math.round(rootTTR * 10.0) / 10.0);
        metrics.put("shannonEntropy", Math.round(shannonEntropy * 100.0) / 100.0);
        metrics.put("markerCount", clichéHits);

        return new DetectionResponse(
                finalAiLikelihood,
                finalHumanLikelihood,
                classification,
                confidence,
                "Enhanced Linguistic & Entropy Engine",
                language,
                explanation,
                getDisclaimer(language),
                metrics,
                sentenceBreakdown
        );
    }

    private String buildExplanation(SupportedLanguage lang, Classification classification,
                                    double cv, double burstiness, int clichés, int humanSignals) {
        if (lang == SupportedLanguage.SI) {
            if (classification == Classification.LIKELY_AI) {
                return String.format("වාක්‍ය ඒකාකාරී බව (විචල්‍යතාව: %.2f) සහ සාමාන්‍ය AI යෙදුම් (%d) අන්තර්ගත වීම නිසා මෙය AI මඟින් ජනනය කළ බවට ඉහළ සම්භාවිතාවක් ඇත.", cv, clichés);
            } else if (classification == Classification.LIKELY_HUMAN) {
                return String.format("ස්වාභාවික වාක්‍ය විචල්‍යතාව (විචල්‍යතාව: %.2f, බර්ස්ටිනස්: %.1f) සහ ස්වභාවික රචනා ලක්ෂණ සහිත බැවින් මෙය මිනිස් රචනයක් බවට ඉඟි කරයි.", cv, burstiness);
            } else {
                return String.format("වාක්‍ය රටා මිශ්‍ර ලක්ෂණ පෙන්වයි (විචල්‍යතාව: %.2f). AI සහ මිනිස් රචනා ලක්ෂණ සමතුලිතව පවතී.", cv);
            }
        } else if (lang == SupportedLanguage.TA) {
            if (classification == Classification.LIKELY_AI) {
                return String.format("வாக்கிய நீள சீரான தன்மை (மாறுபாடு: %.2f) மற்றும் வழக்கமான AI சொற்றொடர்கள் (%d) காணப்படுவதால் இது AI உருவாக்கியதாக இருக்கலாம்.", cv, clichés);
            } else if (classification == Classification.LIKELY_HUMAN) {
                return String.format("இயற்கையான வாக்கிய ஓட்டம் (மாறுபாடு: %.2f, பர்ஸ்டினஸ்: %.1f) மற்றும் தனித்துவமான வெளிப்பாடுகள் மனித எழுத்தை உறுதிப்படுத்துகின்றன.", cv, burstiness);
            } else {
                return String.format("வாக்கிய வடிவங்கள் கலவையான பண்புகளைக் காட்டுகின்றன (மாறுபாடு: %.2f).", cv);
            }
        } else {
            if (classification == Classification.LIKELY_AI) {
                return String.format("High syntactic uniformity (CV: %.2f, burstiness: %.1f) and %d common AI formulaic transitions suggest machine generation.", cv, burstiness, clichés);
            } else if (classification == Classification.LIKELY_HUMAN) {
                return String.format("Dynamic sentence rhythm (CV: %.2f, burstiness: %.1f) with natural cadence and human idioms indicate authentic authorship.", cv, burstiness);
            } else {
                return String.format("Mixed linguistic signals (CV: %.2f, burstiness: %.1f). The text displays both uniform structures and human-like variations.", cv, burstiness);
            }
        }
    }

    private String getDisclaimer(SupportedLanguage language) {
        return switch (language) {
            case SI -> DISCLAIMER_SI;
            case TA -> DISCLAIMER_TA;
            default -> DISCLAIMER_EN;
        };
    }
}
