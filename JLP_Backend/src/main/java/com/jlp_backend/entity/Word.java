package com.jlp_backend.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "word")
@FieldDefaults(level = lombok.AccessLevel.PRIVATE)
public class Word {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "word_id", nullable = false, updatable = false)
    String wordId;

    @Column(name = "word_name", length = 100)
    String wordName;

    @Column(name = "word_meaning", updatable = false, columnDefinition = "TEXT")
    String wordMeaning;

    @Column(name = "word_note", updatable = false)
    String wordNote;

    @Column(name = "word_type", updatable = false)
    String wordType;

    @ManyToOne
    @JsonBackReference
    @JoinColumn(name = "notebook_id", nullable = false)
    Notebook notebook;
}