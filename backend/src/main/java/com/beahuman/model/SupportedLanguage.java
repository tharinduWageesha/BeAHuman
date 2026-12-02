package com.beahuman.model;

public enum SupportedLanguage {
    EN,
    SI,
    TA,
    AUTO;

    public static SupportedLanguage detect(String text) {
        if (text == null || text.isBlank()) {
            return EN;
        }
        int sinhalaCount = 0;
        int tamilCount = 0;
        int latinCount = 0;

        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            Character.UnicodeBlock block = Character.UnicodeBlock.of(c);
            if (block == Character.UnicodeBlock.SINHALA) {
                sinhalaCount++;
            } else if (block == Character.UnicodeBlock.TAMIL) {
                tamilCount++;
            } else if (block == Character.UnicodeBlock.BASIC_LATIN || block == Character.UnicodeBlock.LATIN_1_SUPPLEMENT) {
                if (Character.isLetter(c)) {
                    latinCount++;
                }
            }
        }

        if (sinhalaCount > tamilCount && sinhalaCount > latinCount / 2) {
            return SI;
        } else if (tamilCount > sinhalaCount && tamilCount > latinCount / 2) {
            return TA;
        } else {
            return EN;
        }
    }
}
