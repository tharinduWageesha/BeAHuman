package com.beahuman.humanizer;

import com.beahuman.dto.HumanizationRequest;
import com.beahuman.dto.HumanizationResponse;
import com.beahuman.model.HumanizationLevel;
import com.beahuman.model.SupportedLanguage;
import com.beahuman.model.WritingStyle;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service("basicHumanizationService")
public class BasicHumanizationService implements HumanizationService {

    // Style-specific natural human sentence openers (Free of typical AI clichés)
    private static final Map<WritingStyle, List<String>> STYLE_OPENERS_EN = Map.of(
            WritingStyle.ACADEMIC, List.of(
                    "Upon closer analysis,", "From an empirical standpoint,", "In practice,",
                    "As observed across cases,", "From a wider viewpoint,", "Critically,", "Empirically,"
            ),
            WritingStyle.PROFESSIONAL, List.of(
                    "In practical terms,", "From an operational view,", "Looking at the workflow,",
                    "To achieve this,", "In real-world scenarios,", "Focusing on execution,"
            ),
            WritingStyle.CONVERSATIONAL, List.of(
                    "Here's the interesting part:", "To put it simply,", "In plain terms,",
                    "When you look closer,", "The reality is that", "To be fair,", "Truth is,"
            ),
            WritingStyle.SIMPLE, List.of(
                    "Simply put,", "In short,", "Because of this,", "Most of all,",
                    "Right now,", "At its heart,"
            ),
            WritingStyle.FORMAL, List.of(
                    "Accordingly,", "In this regard,", "By extension,", "Under these conditions,",
                    "Practically speaking,"
            ),
            WritingStyle.CREATIVE, List.of(
                    "At its core,", "Beneath the surface,", "Curiously enough,",
                    "Time and again,", "In a striking way,", "Between the lines,"
            )
    );

    // Sinhala style openers (Natural & flowing, without repetitive clichés)
    private static final List<String> STYLE_OPENERS_SI = List.of(
            "ප්‍රායෝගිකව සලකා බලන විට,", "සැබවින්ම,", "මෙම පසුබිම තුළ,", "සමස්තයක් ලෙස,", "නිරීක්ෂණය වන පරිදි,"
    );

    // Tamil style openers (Natural & flowing, without repetitive clichés)
    private static final List<String> STYLE_OPENERS_TA = List.of(
            "நடைமுறையில் பார்க்கும்போது,", "உண்மையில்,", "இதன் விளைவாக,", "வெளிப்படையாகப் பார்க்கின்,"
    );

    // Comprehensive Lexical & Cliché Replacements (English)
    private static final Map<String, List<String>> ENGLISH_REPLACEMENTS = new LinkedHashMap<>();
    static {
        // Machine Clichés & Overused Fillers
        ENGLISH_REPLACEMENTS.put("delve into", List.of("examine", "explore", "investigate", "look into"));
        ENGLISH_REPLACEMENTS.put("delves into", List.of("examines", "explores", "investigates"));
        ENGLISH_REPLACEMENTS.put("delving into", List.of("examining", "exploring", "investigating"));
        ENGLISH_REPLACEMENTS.put("is a testament to", List.of("demonstrates", "highlights", "substantiates", "clearly reflects"));
        ENGLISH_REPLACEMENTS.put("serves as a testament to", List.of("underscores", "proves", "attests to", "showcases"));
        ENGLISH_REPLACEMENTS.put("stands as a testament to", List.of("proves", "reflects", "points directly to"));
        ENGLISH_REPLACEMENTS.put("rich tapestry of", List.of("dynamic mix of", "diverse landscape of", "vibrant array of"));
        ENGLISH_REPLACEMENTS.put("tapestry of", List.of("blend of", "network of", "array of"));
        ENGLISH_REPLACEMENTS.put("plays a pivotal role", List.of("is fundamental", "is instrumental", "serves as a foundation"));
        ENGLISH_REPLACEMENTS.put("pivotal role", List.of("critical part", "central function", "essential factor"));
        ENGLISH_REPLACEMENTS.put("plays a crucial role", List.of("is vital", "matters deeply", "shapes the outcome"));
        ENGLISH_REPLACEMENTS.put("crucial role", List.of("key role", "major part", "vital aspect"));
        ENGLISH_REPLACEMENTS.put("a plethora of", List.of("a wide array of", "numerous", "an abundance of", "diverse"));
        ENGLISH_REPLACEMENTS.put("plethora of", List.of("multitude of", "wide variety of", "wealth of"));
        ENGLISH_REPLACEMENTS.put("seamlessly integrates", List.of("works smoothly with", "blends naturally into", "connects directly with"));
        ENGLISH_REPLACEMENTS.put("seamlessly blends", List.of("fits naturally", "combines cleanly"));
        ENGLISH_REPLACEMENTS.put("seamlessly", List.of("smoothly", "effortlessly", "naturally"));
        ENGLISH_REPLACEMENTS.put("sheds light on", List.of("clarifies", "reveals", "unpacks", "explains"));
        ENGLISH_REPLACEMENTS.put("shed light on", List.of("clarify", "reveal", "unpack", "explain"));
        ENGLISH_REPLACEMENTS.put("it is crucial to", List.of("we need to", "it is vital to", "it pays to"));
        ENGLISH_REPLACEMENTS.put("it is imperative that", List.of("we must ensure that", "it is essential that"));
        ENGLISH_REPLACEMENTS.put("it is important to remember that", List.of("keep in mind that", "notably,", "remember that"));
        ENGLISH_REPLACEMENTS.put("it is important to note that", List.of("notably,", "importantly,", "worth noting,"));
        ENGLISH_REPLACEMENTS.put("it is worth noting that", List.of("notably,", "pointedly,", "interestingly,"));
        ENGLISH_REPLACEMENTS.put("in order to", List.of("to"));
        ENGLISH_REPLACEMENTS.put("due to the fact that", List.of("because", "since", "given that"));
        ENGLISH_REPLACEMENTS.put("at this point in time", List.of("currently", "today", "at present"));
        ENGLISH_REPLACEMENTS.put("in today's world", List.of("in contemporary society", "nowadays", "presently"));
        ENGLISH_REPLACEMENTS.put("in today's digital age", List.of("today", "in modern times", "in current workflows"));
        ENGLISH_REPLACEMENTS.put("in today's fast-paced world", List.of("today", "in modern times", "in current workflows"));
        ENGLISH_REPLACEMENTS.put("fosters an environment", List.of("builds a culture", "creates conditions", "encourages a space"));
        ENGLISH_REPLACEMENTS.put("foster an environment", List.of("build a culture", "create conditions", "encourage a space"));
        ENGLISH_REPLACEMENTS.put("fosters an innovative environment", List.of("encourages fresh thinking", "builds an innovative culture", "supports new ideas"));
        ENGLISH_REPLACEMENTS.put("foster an innovative environment", List.of("encourage fresh thinking", "build an innovative culture", "support new ideas"));
        ENGLISH_REPLACEMENTS.put("testament to", List.of("evidence of", "proof of", "reflection of"));
        ENGLISH_REPLACEMENTS.put("beacon of", List.of("model of", "hallmark of", "symbol of"));
        ENGLISH_REPLACEMENTS.put("embark on a journey", List.of("begin", "get started", "undertake this initiative"));
        ENGLISH_REPLACEMENTS.put("navigating the complexities", List.of("working through the details", "managing the challenges", "dealing with nuances"));
        ENGLISH_REPLACEMENTS.put("holistic approach", List.of("comprehensive strategy", "well-rounded method", "integrated perspective"));
        ENGLISH_REPLACEMENTS.put("paramount importance", List.of("critical priority", "urgent matter", "central significance"));
        ENGLISH_REPLACEMENTS.put("paving the way", List.of("opening opportunities", "preparing the ground", "leading to"));
        ENGLISH_REPLACEMENTS.put("cornerstone of", List.of("foundation of", "bedrock of", "core pillar of"));
        ENGLISH_REPLACEMENTS.put("deep dive into", List.of("detailed review of", "thorough look at", "close inspection of"));
        ENGLISH_REPLACEMENTS.put("game-changer", List.of("transformative breakthrough", "significant shift", "turning point"));
        ENGLISH_REPLACEMENTS.put("ever-evolving", List.of("constantly changing", "dynamic", "fluid"));
        ENGLISH_REPLACEMENTS.put("harness the power of", List.of("take advantage of", "use", "rely on"));
        ENGLISH_REPLACEMENTS.put("leverage the power of", List.of("make the most of", "use effectively", "tap into"));

        // Connectors & Transitions (Breaking repetitive AI transitions)
        ENGLISH_REPLACEMENTS.put("furthermore", List.of("additionally", "also", "what is more", "on top of that"));
        ENGLISH_REPLACEMENTS.put("moreover", List.of("along with this", "further", "in addition", "besides"));
        ENGLISH_REPLACEMENTS.put("in conclusion", List.of("to wrap up", "ultimately", "all in all", "in summary"));
        ENGLISH_REPLACEMENTS.put("in summary", List.of("briefly put", "to sum up", "in essence"));
        ENGLISH_REPLACEMENTS.put("overall", List.of("on the whole", "taken together", "broadly speaking"));

        // Verb Upgrades
        ENGLISH_REPLACEMENTS.put("utilize", List.of("apply", "use", "leverage", "employ"));
        ENGLISH_REPLACEMENTS.put("utilizes", List.of("applies", "uses", "leverages", "employs"));
        ENGLISH_REPLACEMENTS.put("utilizing", List.of("applying", "using", "leveraging"));
        ENGLISH_REPLACEMENTS.put("facilitate", List.of("support", "enable", "streamline", "help"));
        ENGLISH_REPLACEMENTS.put("facilitates", List.of("supports", "enables", "streamlines", "helps"));
        ENGLISH_REPLACEMENTS.put("demonstrate", List.of("show", "illustrate", "evidence", "reveal"));
        ENGLISH_REPLACEMENTS.put("demonstrates", List.of("shows", "illustrates", "reveals", "substantiates"));
        ENGLISH_REPLACEMENTS.put("highlights the importance of", List.of("underscores", "emphasizes", "brings attention to"));
        ENGLISH_REPLACEMENTS.put("plays a vital role in", List.of("is key to", "substantially drives", "is central to"));
    }

    // Sinhala Structural & Lexical Replacements
    private static final Map<String, List<String>> SINHALA_REPLACEMENTS = new LinkedHashMap<>();
    static {
        SINHALA_REPLACEMENTS.put("විශේෂයෙන්ම සඳහන් කළ යුතු වන්නේ", List.of(
                "පැහැදිලිව පෙනී යන්නේ,", "සැලකිය යුතු පරිදි,", "ප්‍රධාන වශයෙන් සැලකිය හැක්කේ,"
        ));
        SINHALA_REPLACEMENTS.put("අවසාන වශයෙන් කිව හැක්කේ", List.of(
                "සමස්තයක් වශයෙන් සලකා බලන විට,", "කෙටියෙන් කිවහොත්,", "අවසානයේදී පැහැදිලි වන්නේ,"
        ));
        SINHALA_REPLACEMENTS.put("භාවිතා කරනු ලබයි", List.of("යොදා ගැනේ", "භාවිත කරයි", "ප්‍රයෝජනයට ගනී"));
        SINHALA_REPLACEMENTS.put("භාවිතා කරනු ලැබේ", List.of("යොදා ගනී", "ප්‍රයෝජනයට ගැනේ", "ක්‍රියාවට නැංවේ"));
        SINHALA_REPLACEMENTS.put("සිදු කරනු ලබයි", List.of("ක්‍රියාත්මක කරයි", "සිදු කරයි", "ක්‍රියාවට නංවයි"));
        SINHALA_REPLACEMENTS.put("සිදු කරනු ලැබේ", List.of("සිදු වේ", "ක්‍රියාත්මක වේ", "නිරීක්ෂණය වේ"));
        SINHALA_REPLACEMENTS.put("අත්‍යවශ්‍ය සාධකයක් බවට පත්ව ඇත", List.of("ප්‍රමුඛ අවශ්‍යතාවයක් බවට පත්ව තිබේ", "මූලික පදනම වී ඇත"));
        SINHALA_REPLACEMENTS.put("වැදගත් කාර්යභාරයක් ඉටු කරනු ලබයි", List.of("සුවිශේෂී දායකත්වයක් සපයයි", "ප්‍රමුඛ මෙහෙවරක් ඉටු කරයි"));
        SINHALA_REPLACEMENTS.put("වැදගත් කාර්යභාරයක් ඉටු කරයි", List.of("සුවිශේෂී දායකත්වයක් සපයයි", "ප්‍රමුඛ මෙහෙවරක් ඉටු කරයි"));
        SINHALA_REPLACEMENTS.put("වැඩිදියුණු කිරීම සඳහා", List.of("නංවාලීම අරමුණු කරගනිමින්", "ප්‍රවර්ධනය කිරීමට"));
        SINHALA_REPLACEMENTS.put("නිරීක්ෂණය කළ හැක", List.of("පැහැදිලිව දැකගත හැකිය", "දක්නට ලැබේ"));
        SINHALA_REPLACEMENTS.put("ක්‍රියාත්මක කරනු ලබයි", List.of("ක්‍රියාත්මක කරයි", "ක්‍රියාවට නංවයි"));
        SINHALA_REPLACEMENTS.put("මූලික වශයෙන්", List.of("ප්‍රධාන වශයෙන්,", "විශේෂයෙන්,"));
        SINHALA_REPLACEMENTS.put("සාක්ෂි දරයි", List.of("පෙන්නුම් කරයි", "තහවුරු කර පෙන්වයි"));
        SINHALA_REPLACEMENTS.put("තහවුරු කරයි", List.of("පෙන්වා දෙයි", "පැහැදිලි කරයි"));
        SINHALA_REPLACEMENTS.put("ඉඩකඩ සලසා දෙයි", List.of("මඟ පාදයි", "අවස්ථාව උදා කරයි"));
        SINHALA_REPLACEMENTS.put("කෙසේ වෙතත්", List.of("එසේ වුවද,", "කෙසේ නමුදු,", "අනෙක් අතට,"));
        SINHALA_REPLACEMENTS.put("එබැවින්", List.of("එහි ප්‍රතිඵලයක් ලෙස,", "එනිසා,", "මේ හේතුවෙන්,"));
        SINHALA_REPLACEMENTS.put("තවද", List.of("එමෙන්ම,", "මීට අමතරව,", "තවදුරටත්,"));
    }

    // Tamil Structural & Lexical Replacements
    private static final Map<String, List<String>> TAMIL_REPLACEMENTS = new LinkedHashMap<>();
    static {
        TAMIL_REPLACEMENTS.put("குறிப்பிடத்தக்க வகையில்", List.of(
                "தெளிவாகப் பார்க்கையில்,", "முக்கியமாக கவனிக்கப்பட வேண்டியது,", "வெளிப்படையாக நோக்குகையில்,"
        ));
        TAMIL_REPLACEMENTS.put("முடிவாக கூறின்", List.of(
                "சுருக்கமாகப் பார்க்கும்போது,", "மொத்தத்தில் நோக்குகையில்,", "முடிவாக,"
        ));
        TAMIL_REPLACEMENTS.put("பயன்படுத்தப்படுகிறது", List.of("கையாளப்படுகிறது", "உபயோகிக்கப்படுகிறது", "நடைமுறையில் உள்ளது"));
        TAMIL_REPLACEMENTS.put("செயல்படுத்தப்படுகிறது", List.of("நடைமுறைக்கு வருகிறது", "முன்னெடுக்கப்படுகிறது", "செயல்வடிவம் பெறுகிறது"));
        TAMIL_REPLACEMENTS.put("இன்றியமையாத ஒன்றாக கருதப்படுகிறது", List.of("முக்கிய தேவையாக உள்ளது", "அடிப்படை அடித்தளமாக விளங்குகிறது"));
        TAMIL_REPLACEMENTS.put("இன்றியமையாத ஒன்றாக விளங்குகிறது", List.of("முக்கிய தேவையாக இருக்கிறது", "மையப்புள்ளியாக விளங்குகிறது"));
        TAMIL_REPLACEMENTS.put("முக்கிய பங்கு வகிக்கிறது", List.of("பெரும் பங்களிப்பை வழங்குகிறது", "தனித்துவமான இடத்தை வகிக்கிறது"));
        TAMIL_REPLACEMENTS.put("மேம்படுத்துவதற்காக", List.of("வளப்படுத்துவதற்கு ஏதுவாக", "உயர்த்துவதற்காக"));
        TAMIL_REPLACEMENTS.put("காண முடிகிறது", List.of("தெளிவாக புலப்படுகிறது", "வெளிப்பட்டு நிற்கிறது"));
        TAMIL_REPLACEMENTS.put("சான்றாக அமைகிறது", List.of("நிரூபிக்கிறது", "தெளிவுபடுத்துகிறது"));
        TAMIL_REPLACEMENTS.put("வழிகோலுகிறது", List.of("வழிவகுக்கிறது", "வாய்ப்பளிக்கிறது"));
        TAMIL_REPLACEMENTS.put("முன்னெடுக்கப்படுகிறது", List.of("செயலாக்கப்படுகிறது", "முன்னகர்த்தப்படுகிறது"));
        TAMIL_REPLACEMENTS.put("ஆயினும்", List.of("எனினும்,", "அதே வேளையில்,", "மறுபுறம்,"));
        TAMIL_REPLACEMENTS.put("எனவே", List.of("இதன் காரணமாக,", "இதன் விளைவாக,", "ஆகவே,"));
        TAMIL_REPLACEMENTS.put("மேலும்", List.of("அத்துடன்,", "இவற்றுடன் கூடவே,", "கூடுதலாக,"));
    }

    @Override
    public boolean isAvailable() {
        return true;
    }

    @Override
    public String getEngineName() {
        return "Enhanced Linguistic & Restructuring Engine";
    }

    @Override
    public HumanizationResponse humanize(HumanizationRequest request) {
        String rawText = request.getText() != null ? request.getText().trim() : "";
        SupportedLanguage language = request.getLanguage();
        if (language == null || language == SupportedLanguage.AUTO) {
            language = SupportedLanguage.detect(rawText);
        }

        HumanizationLevel level = request.getLevel() != null ? request.getLevel() : HumanizationLevel.STANDARD;
        WritingStyle style = request.getStyle() != null ? request.getStyle() : WritingStyle.ACADEMIC;

        if (rawText.isBlank()) {
            return new HumanizationResponse("", "", 0, language, level, style, getEngineName(),
                    "No text provided.");
        }

        String humanized = processText(rawText, language, level, style);
        int wordCount = countWords(humanized);

        String note = (language == SupportedLanguage.EN)
                ? "Machine clichés eliminated; sentence cadence and burstiness elevated to natural human levels."
                : (language == SupportedLanguage.SI)
                ? "AI සූත්‍ර ඉවත් කර, වාක්‍ය රිද්මය සහ මිනිස් විචල්‍යතාවය උසස් මට්ටමෙන් ප්‍රතිසංවිධානය කරන ලදී."
                : "AI வாசகங்கள் நீக்கப்பட்டு, மனிதநேய வாக்கிய ஓட்டம் மற்றும் தாள நயம் மேம்படுத்தப்பட்டது.";

        return new HumanizationResponse(
                rawText,
                humanized,
                wordCount,
                language,
                level,
                style,
                getEngineName(),
                note
        );
    }

    private String processText(String text, SupportedLanguage language, HumanizationLevel level, WritingStyle style) {
        String[] paragraphs = text.split("(\\r?\\n){2,}");
        StringBuilder result = new StringBuilder();

        for (int i = 0; i < paragraphs.length; i++) {
            String para = paragraphs[i].trim();
            if (para.isEmpty()) continue;

            // Preserve markdown headings, lists, or tables intact
            if (para.startsWith("#") || para.startsWith("* ") || para.startsWith("- ") ||
                    (para.length() < 30 && !para.endsWith(".") && !para.endsWith("?") && !para.endsWith("!"))) {
                result.append(para);
            } else {
                String refinedPara = refineParagraph(para, language, level, style, i);
                result.append(refinedPara);
            }

            if (i < paragraphs.length - 1) {
                result.append("\n\n");
            }
        }

        return result.toString();
    }

    private String refineParagraph(String para, SupportedLanguage language, HumanizationLevel level, WritingStyle style, int paraIndex) {
        String output = para;

        if (language == SupportedLanguage.EN) {
            output = applyEnglishDeepHumanization(output, level, style, paraIndex);
        } else if (language == SupportedLanguage.SI) {
            output = applySinhalaDeepHumanization(output, level, style, paraIndex);
        } else if (language == SupportedLanguage.TA) {
            output = applyTamilDeepHumanization(output, level, style, paraIndex);
        }

        // Clean double spaces and punctuation spacing
        output = output.replaceAll("[ ]{2,}", " ");
        output = output.replaceAll(" ,", ",");
        output = output.replaceAll(" \\.", ".");
        output = output.replaceAll(" \\?", "?");
        output = output.replaceAll(" !", "!");

        return output.trim();
    }

    private String applyEnglishDeepHumanization(String text, HumanizationLevel level, WritingStyle style, int paraIndex) {
        // Step 1: Aggressively eliminate known AI clichés and mechanical phrases
        String result = applyReplacements(text, ENGLISH_REPLACEMENTS);

        // Step 2: Natural human contractions (for conversational, creative, standard, and simple styles)
        if (style != WritingStyle.FORMAL) {
            result = result.replaceAll("(?i)\\bdo not\\b", "don't");
            result = result.replaceAll("(?i)\\bcannot\\b", "can't");
            result = result.replaceAll("(?i)\\bwill not\\b", "won't");
            result = result.replaceAll("(?i)\\bit is\\b", "it's");
            result = result.replaceAll("(?i)\\bthey are\\b", "they're");
            result = result.replaceAll("(?i)\\bwe are\\b", "we're");
            result = result.replaceAll("(?i)\\bthat is\\b", "that's");
            result = result.replaceAll("(?i)\\bthere is\\b", "there's");
        }

        // Step 3: Sentence Restructuring & Burstiness Modulation
        result = modulateSentenceBurstiness(result, style, level, paraIndex);

        return result;
    }

    private String modulateSentenceBurstiness(String text, WritingStyle style, HumanizationLevel level, int paraIndex) {
        String[] sentences = text.split("(?<=[.!?])\\s+");
        if (sentences.length <= 1) return text;

        List<String> openers = STYLE_OPENERS_EN.getOrDefault(style, STYLE_OPENERS_EN.get(WritingStyle.ACADEMIC));
        StringBuilder sb = new StringBuilder();
        Random rng = new Random(42 + paraIndex);

        int consecutiveSameStart = 0;
        String prevFirstWord = "";

        for (int i = 0; i < sentences.length; i++) {
            String s = sentences[i].trim();
            if (s.isEmpty()) continue;

            String[] words = s.split("\\s+");
            String firstWord = words.length > 0 ? words[0].toLowerCase() : "";

            // Check if repetitive starter
            if (firstWord.equals(prevFirstWord) || (firstWord.equals("the") && prevFirstWord.equals("this"))) {
                consecutiveSameStart++;
            } else {
                consecutiveSameStart = 0;
            }
            prevFirstWord = firstWord;

            // Restructure monotonous sentence openers
            if (consecutiveSameStart >= 1 || (level == HumanizationLevel.ADVANCED && i % 3 == 1 && s.length() > 35)) {
                String chosenOpener = openers.get(rng.nextInt(openers.size()));
                if (!s.startsWith(chosenOpener) && !s.contains(chosenOpener)) {
                    if (s.length() > 1 && Character.isUpperCase(s.charAt(0)) && !s.startsWith("I ") && !s.startsWith("Dr.") && !s.startsWith("Mr.")) {
                        s = chosenOpener + " " + Character.toLowerCase(s.charAt(0)) + s.substring(1);
                    } else {
                        s = chosenOpener + " " + s;
                    }
                    consecutiveSameStart = 0;
                }
            }

            // Break up uniform sentences (> 14 words) with natural human variation
            if (words.length > 14) {
                s = breakSentenceForBurstiness(s);
            }

            sb.append(s);
            if (i < sentences.length - 1) {
                sb.append(" ");
            }
        }

        return sb.toString();
    }

    private String breakSentenceForBurstiness(String sentence) {
        // Break with comma + conjunction or em dash for human variety
        Pattern p1 = Pattern.compile("(?i)(,\\s+(which also|and furthermore|while at the same time|whereby|in which))\\s+");
        Matcher m1 = p1.matcher(sentence);
        if (m1.find()) {
            return sentence.substring(0, m1.start()) + ". What is more, " + sentence.substring(m1.end());
        }

        // Break at ', and '
        Pattern p2 = Pattern.compile("(?i)(,\\s+and\\s+)");
        Matcher m2 = p2.matcher(sentence);
        if (m2.find()) {
            return sentence.substring(0, m2.start()) + ". Also, " + sentence.substring(m2.end());
        }

        // Break at ', but '
        Pattern p3 = Pattern.compile("(?i)(,\\s+but\\s+)");
        Matcher m3 = p3.matcher(sentence);
        if (m3.find()) {
            return sentence.substring(0, m3.start()) + ". Yet, " + sentence.substring(m3.end());
        }

        return sentence;
    }

    private String applySinhalaDeepHumanization(String text, HumanizationLevel level, WritingStyle style, int paraIndex) {
        String result = applyReplacements(text, SINHALA_REPLACEMENTS);

        // Inject burstiness transitionals in Sinhala
        String[] sentences = result.split("(?<=[.!?\\u0DF4])\\s+");
        if (sentences.length > 1) {
            StringBuilder sb = new StringBuilder();
            Random rng = new Random(100 + paraIndex);

            for (int i = 0; i < sentences.length; i++) {
                String s = sentences[i].trim();
                if (i == 1 && level != HumanizationLevel.LIGHT && s.length() > 25) {
                    String opener = STYLE_OPENERS_SI.get(rng.nextInt(STYLE_OPENERS_SI.size()));
                    if (!s.contains(opener)) {
                        s = opener + " " + s;
                    }
                }
                sb.append(s);
                if (i < sentences.length - 1) {
                    sb.append(" ");
                }
            }
            result = sb.toString();
        }

        return result;
    }

    private String applyTamilDeepHumanization(String text, HumanizationLevel level, WritingStyle style, int paraIndex) {
        String result = applyReplacements(text, TAMIL_REPLACEMENTS);

        // Inject burstiness transitionals in Tamil
        String[] sentences = result.split("(?<=[.!?])\\s+");
        if (sentences.length > 1) {
            StringBuilder sb = new StringBuilder();
            Random rng = new Random(200 + paraIndex);

            for (int i = 0; i < sentences.length; i++) {
                String s = sentences[i].trim();
                if (i == 1 && level != HumanizationLevel.LIGHT && s.length() > 25) {
                    String opener = STYLE_OPENERS_TA.get(rng.nextInt(STYLE_OPENERS_TA.size()));
                    if (!s.contains(opener)) {
                        s = opener + " " + s;
                    }
                }
                sb.append(s);
                if (i < sentences.length - 1) {
                    sb.append(" ");
                }
            }
            result = sb.toString();
        }

        return result;
    }

    private String applyReplacements(String text, Map<String, List<String>> dict) {
        String current = text;
        Random rng = new Random(42);

        for (Map.Entry<String, List<String>> entry : dict.entrySet()) {
            String key = entry.getKey();
            boolean isAscii = key.chars().allMatch(c -> c < 128);
            String patternStr;
            if (isAscii) {
                patternStr = "(?i)\\b" + Pattern.quote(key) + "\\b";
            } else {
                patternStr = "(?<=^|[\\s\\p{Punct}])" + Pattern.quote(key) + "(?=[\\s\\p{Punct}]|$)";
            }
            Pattern pattern = Pattern.compile(patternStr, Pattern.UNICODE_CHARACTER_CLASS);
            Matcher matcher = pattern.matcher(current);

            StringBuffer sb = new StringBuffer();
            while (matcher.find()) {
                List<String> options = entry.getValue();
                String choice = options.get(rng.nextInt(options.size()));

                if (isAscii && Character.isUpperCase(matcher.group().charAt(0))) {
                    choice = Character.toUpperCase(choice.charAt(0)) + choice.substring(1);
                }
                matcher.appendReplacement(sb, Matcher.quoteReplacement(choice));
            }
            matcher.appendTail(sb);
            current = sb.toString();
        }

        return current;
    }

    private int countWords(String text) {
        if (text == null || text.isBlank()) return 0;
        return text.trim().split("\\s+").length;
    }
}
