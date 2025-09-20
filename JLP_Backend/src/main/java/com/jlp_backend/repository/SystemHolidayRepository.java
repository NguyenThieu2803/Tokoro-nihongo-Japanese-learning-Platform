package com.jlp_backend.repository;

import com.jlp_backend.entity.SystemHoliday;
import com.jlp_backend.enums.CalendarType; // Import CalendarType
import org.springframework.data.jpa.repository.JpaRepository;

public interface SystemHolidayRepository extends JpaRepository<SystemHoliday, Long> {
    boolean existsByDayAndMonthAndCalendarType(int day, int month, CalendarType calendarType); // Change String to CalendarType
}
