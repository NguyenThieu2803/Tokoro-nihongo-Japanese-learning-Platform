package com.jlp_backend.entity;

import com.jlp_backend.enums.CalendarType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "system_holiday")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SystemHoliday {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column
    int day;

    @Column
    int month;

    @Column(length = 255)
    String description;

    @Enumerated(EnumType.STRING)
    @Column
    CalendarType calendarType;

    @Column
    LocalDate vacationDate;

    @Column(nullable = false, updatable = false)
    LocalDateTime createdAt;

    LocalDateTime updatedAt;
}
