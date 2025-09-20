package com.jlp_backend.controller;


import com.jlp_backend.dto.SystemHolidayDto;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.service.interfaces.SystemHolidayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.coyote.BadRequestException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/holidays")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class SystemHolidayController {

    private final SystemHolidayService holidayService;

    @PostMapping
    public ResponseEntity<ApiResponse<SystemHolidayDto>> create(@Valid @RequestBody SystemHolidayDto dto, HttpServletRequest request) throws BadRequestException {
        request.getAttribute("userId");
        return ResponseEntity.ok(new ApiResponse<>(true, "Created holiday successfully!", holidayService.create(dto)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, List<SystemHolidayDto>>>> getAll(HttpServletRequest request) {
        request.getAttribute("userId");
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all holidays successfully!", holidayService.getAll()));
    }


    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SystemHolidayDto>> getHolidayById(@PathVariable Long id, HttpServletRequest request) {
        request.getAttribute("userId");
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all holidays successfully!", holidayService.getHolidayById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SystemHolidayDto>> update(@PathVariable Long id, @Valid @RequestBody SystemHolidayDto dto, HttpServletRequest request) throws BadRequestException {
        request.getAttribute("userId");
        return ResponseEntity.ok(new ApiResponse<>(true, "Updated holiday successfully!", holidayService.update(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id, HttpServletRequest request) {
        request.getAttribute("userId");
        holidayService.delete(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Deleted holiday successfully!", null));
    }
}
