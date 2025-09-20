package com.jlp_backend.enums;


public enum Expertise {
    JLPT_N1("JLPT N1"),
    JLPT_N2("JLPT N2"),
    JLPT_N3("JLPT N3"),
    JLPT_N4("JLPT N4"),
    JLPT_N5("JLPT N5"),
    BEGINNER("Beginner"),
    INTERMEDIATE("Intermediate"),
    ADVANCED("Advanced"),
    BUSINESS("Business"),
    CONVERSATIONAL("Conversational"),
    READING("Reading"),
    WRITING("Writing"),
    GRAMMAR("Grammar"),
    KANJI("Kanji"),
    CULTURAL("Cultural"),
    SPEAKING("Speaking"),
    HIRAGANA("Hiragana"),
    KATAKANA("Katakana"),
    VOCABULARY("Vocabulary"),
    LISTENING("Listening"),
    TRANSLATION("Translation"),
    PRONUNCIATION("Pronunciation"),
    HONORIFICS("Honorifics"),
    KEIGO("Keigo"),
    FORMAL_JAPANESE("Formal Japanese"),
    TRAVEL_JAPANESE("Travel Japanese"),
    ANIME_JAPANESE("Anime Japanese"),
    MANGA_JAPANESE("Manga Japanese"),
    DAILY_CONVERSATION("Daily Conversation"),
    EXAM_PREPARATION("Exam Preparation"),
    ONLINE_TEACHING("Online Teaching"),
    CHILDRENS_JAPANESE("Children's Japanese"),
    PROFESSIONAL_JAPANESE("Professional Japanese"),
    JLPT_PREPARATION("JLPT Preparation"),
    JAPANESE_CULTURE("Japanese Culture"),
    JAPANESE_LITERATURE("Japanese Literature"),
    JAPANESE_HISTORY("Japanese History"),
    TECHNICAL_JAPANESE("Technical Japanese"),
    ACADEMIC_JAPANESE("Academic Japanese"),
    JAPANESE_FOR_ENGINEERS("Japanese for Engineers"),
    JAPANESE_FOR_MEDICAL_PROFESSIONALS("Japanese for Medical Professionals"),
    JAPANESE_FOR_BUSINESS_PROFESSIONALS("Japanese for Business Professionals");

    private final String displayName;

    Expertise(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
