package com.jlp_backend.dto.response;

import com.jlp_backend.entity.Word;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@Setter
@AllArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class WordResponse {
    String wordId;
    String wordName;
    String wordMeaning;
    String wordNote;
    String wordType;
    NotebookResponse notebook;

    public static WordResponse fromEntity(Word word) {
        return new WordResponse(
                word.getWordId(),
                word.getWordName(),
                word.getWordMeaning(),
                word.getWordNote(),
                word.getWordType(),
                word.getNotebook() != null ? new NotebookResponse(
                        word.getNotebook().getNotebookId(),
                        word.getNotebook().getName(),
                        word.getNotebook().getWords().size(),
                        word.getNotebook().getCreatedDate()
                ) : null
        );
    }

    // Chuyển đổi danh sách Word sang danh sách WordResponse
    public static List<WordResponse> convertToResponseList(List<Word> words) {
        return words.stream().map(WordResponse::fromEntity).toList();
    }
}
