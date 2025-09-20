package com.jlp_backend.service.interfaces;

import com.jlp_backend.dto.SystemHolidayDto;
import org.apache.coyote.BadRequestException;

import java.util.List;
import java.util.Map;

public interface SystemHolidayService {
    SystemHolidayDto create(SystemHolidayDto dto) throws BadRequestException;
    Map<String, List<SystemHolidayDto>> getAll();
    SystemHolidayDto getHolidayById(Long id);
    SystemHolidayDto update(Long id, SystemHolidayDto dto) throws BadRequestException;
    void delete(Long id);
}
