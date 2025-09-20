package com.jlp_backend.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "notebook")
public class Notebook {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "notebook_id", nullable = false, updatable = false)
    String notebookId;

    @Column(name = "name", length = 100)
    private String name;

    @Column(name = "created_date", updatable = false)
    private LocalDate createdDate = LocalDate.now();

    @Column(name = "user_id", nullable = false)
    private String userId;

    @JsonManagedReference
    @OneToMany(mappedBy = "notebook", cascade = CascadeType.ALL)
    private List<Word> words;
}