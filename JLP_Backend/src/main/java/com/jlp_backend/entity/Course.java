package com.jlp_backend.entity;


import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Table(name = "course")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String courseId;

    @Column(nullable = false)
    String title;

    String introUrl;

    @Column(nullable = false)
    String description;

    @Column(nullable = false)
    String benefits;

    @Column(nullable = false)
    Integer price;

    @Column(nullable = false)
    int durationWeeks;

    @ManyToOne
    @JoinColumn(name = "teacher_id", nullable = false)
    Teacher teacher;

    @ElementCollection
    @CollectionTable(name = "sample_schedule", joinColumns = @JoinColumn(name = "course_id"))
    List<SampleSchedule> sampleSchedules = new ArrayList<>();

    @Column(nullable = false)
    boolean deleted = false;

    @Column(name = "created_at")
    LocalDateTime createdAt = LocalDateTime.now();

    @Temporal(TemporalType.TIMESTAMP)
    LocalDateTime deletedAt;
}
