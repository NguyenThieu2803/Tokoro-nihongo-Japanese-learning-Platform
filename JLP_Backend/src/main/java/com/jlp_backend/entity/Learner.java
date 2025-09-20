package com.jlp_backend.entity;

import com.jlp_backend.entity.exam.Submission;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@Table(name = "learner")
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Learner {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "learner_id", nullable = false, updatable = false)
    String learnerId;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    User user;

    @OneToMany(mappedBy = "learner", cascade = CascadeType.ALL, orphanRemoval = true)
    List<Submission> submissions = new ArrayList<>();
}
