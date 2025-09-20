package com.jlp_backend.service;

import com.jlp_backend.dto.response.DictionaryResponse;
import com.jlp_backend.entity.User;
import com.jlp_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class DictionaryService {
    private final RestTemplate restTemplate;
    private final UserRepository userRepository;

    public DictionaryResponse searchWord(String keyword) {
        JSONArray data = fetchJishoData(keyword);
        if (data == null || data.isEmpty()) {
            return null;
        }

        // Process the first entry
        JSONObject wordData = data.getJSONObject(0);
        return processWordData(keyword, wordData);
    }

    public String searchWordExplorer(String userId, String keyword) {
        User user = userRepository.findById(userId).orElse(null);
        assert user != null;
        String apiUrl = "https://jisho.org/api/v1/search/words?keyword=" + keyword.replace(" ", "%23") + "&jlpt-" + user.getLevel().getLevelName().toLowerCase(Locale.ROOT);
        return restTemplate.getForObject(apiUrl, String.class);
    }

    private JSONArray fetchJishoData(String keyword) {
        String apiUrl = "https://jisho.org/api/v1/search/words?keyword=" + keyword.replace(" ", "%20");
        try {
            String response = restTemplate.getForObject(apiUrl, String.class);
            if (response == null) return new JSONArray();
            JSONObject jsonResponse = new JSONObject(response);
            if (jsonResponse.has("data")) {
                return jsonResponse.getJSONArray("data");
            }
            return new JSONArray();
        } catch (Exception e) {
            System.err.println("Lỗi khi gọi API Jisho: " + e.getMessage());
            return new JSONArray();
        }
    }

    private DictionaryResponse processWordData(String keyword, JSONObject wordData) {
        DictionaryResponse newWord = new DictionaryResponse();
        newWord.setKeyword(keyword);

        // Extract kanji and reading
        String kanji = getJsonValue(wordData, "word");
        String reading = getJsonValue(wordData, "reading");
        newWord.setKanji(kanji.isEmpty() ? keyword : kanji); // Fallback to keyword if kanji is empty
        newWord.setReading(reading.isEmpty() ? "" : reading);

        // Set common and jlptLevel
        newWord.setCommon(wordData.optBoolean("is_common", false));
        newWord.setJlptLevel(getJlptLevel(wordData));

        // Set meanings and parts of speech
        newWord.setMeanings(new ArrayList<>(getMeanings(wordData)));
        List<String> partsOfSpeech = getPartsOfSpeech(wordData);
        if (partsOfSpeech.isEmpty()) {
            partsOfSpeech.add("Noun"); // Default to Noun if no parts of speech found
        }
        newWord.setPartsOfSpeech(partsOfSpeech);

        // Set external links
        newWord.setExternalLinks(new ArrayList<>(getExternalLinks(wordData)));

        // Wikipedia definition (set as empty)
        newWord.setWikipediaDefinition("");

        return newWord;
    }

    private List<String> getMeanings(JSONObject wordData) {
        List<String> meanings = new ArrayList<>();
        if (wordData.has("senses")) {
            JSONArray senses = wordData.getJSONArray("senses");
            for (int j = 0; j < senses.length(); j++) {
                JSONArray definitions = senses.getJSONObject(j).optJSONArray("english_definitions");
                if (definitions != null) {
                    for (int k = 0; k < definitions.length(); k++) {
                        meanings.add(definitions.getString(k));
                    }
                }
            }
        }
        return meanings;
    }

    private List<String> getPartsOfSpeech(JSONObject wordData) {
        List<String> partsOfSpeech = new ArrayList<>();
        if (wordData.has("senses")) {
            JSONArray senses = wordData.getJSONArray("senses");
            for (int i = 0; i < senses.length(); i++) {
                JSONArray posArray = senses.getJSONObject(i).optJSONArray("parts_of_speech");
                if (posArray != null) {
                    for (int j = 0; j < posArray.length(); j++) {
                        partsOfSpeech.add(posArray.getString(j));
                    }
                }
            }
        }
        return partsOfSpeech;
    }

    private String getJlptLevel(JSONObject wordData) {
        if (wordData.has("jlpt")) {
            JSONArray jlptArray = wordData.getJSONArray("jlpt");
            if (!jlptArray.isEmpty()) {
                return jlptArray.getString(0);
            }
        }
        return null;
    }

    private List<String> getExternalLinks(JSONObject wordData) {
        List<String> links = new ArrayList<>();
        if (wordData.has("links")) {
            JSONArray linksArray = wordData.getJSONArray("links");
            for (int i = 0; i < linksArray.length(); i++) {
                JSONObject linkObj = linksArray.getJSONObject(i);
                if (linkObj.has("url")) {
                    links.add(linkObj.getString("url"));
                }
            }
        }
        return links;
    }

    private String getJsonValue(JSONObject json, String objectKey) {
        try {
            if (json.has("japanese")) {
                JSONArray array = json.getJSONArray("japanese");
                if (!array.isEmpty() && array.getJSONObject(0).has(objectKey)) {
                    return array.getJSONObject(0).optString(objectKey, "");
                }
            }
            return "";
        } catch (Exception e) {
            return "";
        }
    }
}