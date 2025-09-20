package com.jlp_backend.service;

import com.jlp_backend.dto.SystemHolidayDto;
import com.jlp_backend.entity.SystemHoliday;
import com.jlp_backend.exception.NotFoundException;
import com.jlp_backend.repository.SystemHolidayRepository;
import com.jlp_backend.service.interfaces.SystemHolidayService;
import com.jlp_backend.enums.CalendarType; // Import CalendarType
import lombok.RequiredArgsConstructor;
import org.apache.coyote.BadRequestException;
import org.springframework.stereotype.Service;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SystemHolidayServiceImpl implements SystemHolidayService {
    private final SystemHolidayRepository repository;

    @Override
    public SystemHolidayDto create(@Valid SystemHolidayDto dto) throws BadRequestException {
        LocalDate vacationDate = resolveVacationDate(dto);
        SystemHoliday holiday = SystemHoliday.builder()
                .day(dto.getDay())
                .month(dto.getMonth())
                .description(dto.getDescription())
                .calendarType(dto.getCalendarType() != null ? dto.getCalendarType() : null)
                .createdAt(LocalDateTime.now())
                .vacationDate(vacationDate)
                .updatedAt(LocalDateTime.now())
                .build();

        return toDto(repository.save(holiday));
    }

    @Override
    public Map<String, List<SystemHolidayDto>> getAll() {
        List<SystemHolidayDto> fixed = new ArrayList<>();
        List<SystemHolidayDto> recurring = new ArrayList<>();

        for (SystemHoliday holiday : repository.findAll()) {
            SystemHolidayDto dto = toDto(holiday);

            if (holiday.getVacationDate() != null && (holiday.getDay() == 0 || holiday.getMonth() == 0)) {
                fixed.add(dto);
            } else {
                recurring.add(dto);
            }
        }

        Map<String, List<SystemHolidayDto>> result = new HashMap<>();
        result.put("fixed", fixed);
        result.put("recurring", recurring);

        return result;
    }


    @Override
    public SystemHolidayDto getHolidayById(Long id) {
        SystemHoliday holiday = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Holiday not found"));
        return toDto(holiday);
    }

    @Override
    public SystemHolidayDto update(Long id, @Valid SystemHolidayDto dto) throws BadRequestException {
        SystemHoliday holiday = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Holiday not found"));

        holiday.setDay(dto.getDay());
        holiday.setMonth(dto.getMonth());
        holiday.setDescription(dto.getDescription());
        holiday.setCalendarType(dto.getCalendarType() != null ? dto.getCalendarType() : null);
        holiday.setVacationDate(resolveVacationDate(dto));
        holiday.setUpdatedAt(LocalDateTime.now());

        return toDto(repository.save(holiday));
    }

    @Override
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Holiday not found");
        }
        repository.deleteById(id);
    }


    private SystemHolidayDto toDto(SystemHoliday holiday) {
        return SystemHolidayDto.builder()
                .id(holiday.getId())
                .day(holiday.getDay())
                .month(holiday.getMonth())
                .description(holiday.getDescription())
                .calendarType(holiday.getCalendarType())
                .vacationDate(holiday.getVacationDate() != null ? holiday.getVacationDate().toString() : null) // Handle null
                .build();
    }

    private LocalDate resolveVacationDate(SystemHolidayDto dto) throws BadRequestException {
        if (dto.getVacationDate() != null && !dto.getVacationDate().isBlank()) {
            return LocalDate.parse(dto.getVacationDate());
        }
        return null;
    }
}
