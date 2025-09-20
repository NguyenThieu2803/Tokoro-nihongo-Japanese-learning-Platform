package com.jlp_backend.dto;

import com.jlp_backend.enums.CalendarType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SystemHolidayDto {
    Long id;
    int day;
    int month;
    String vacationDate;
    @NotBlank(message = "Description cannot be blank")
    String description;
    CalendarType calendarType;
}
