package com.jlp_backend.controller;

import com.jlp_backend.dto.ScheduleDto;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.VerifyScheduleResponse;
import com.jlp_backend.service.ScheduleService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/schedules")
@RequiredArgsConstructor
public class ScheduleController {
    private final ScheduleService scheduleService;

    /**
     * API get schedule by teacher id
     */
    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<ApiResponse<List<ScheduleDto>>> getTeacherSchedules(@PathVariable String teacherId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        List<ScheduleDto> schedules = scheduleService.getTeacherSchedules(teacherId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get teacher schedules successfully", schedules));
    }

    /**
     * API get schedule by learner id
     */
    @GetMapping("/learner/{learnerId}")
    public ResponseEntity<ApiResponse<List<ScheduleDto>>> getLearnerSchedules(@PathVariable String learnerId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        List<ScheduleDto> schedules = scheduleService.getLearnerSchedules(learnerId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get learner schedules successfully", schedules));
    }

    @GetMapping("/meeting/end-time/{scheduleId}")
    public ResponseEntity<ApiResponse<Map<String, String>>> getEndTime(@PathVariable String scheduleId) {
        System.out.println("Schedule ID: " + scheduleId);
        String endTime = scheduleService.getScheduleById(scheduleId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get end time successfully", Map.of("endTime", endTime)));
    }

    @GetMapping("/meeting/verify/{scheduleId}")
    public ApiResponse<VerifyScheduleResponse> verifySchedule(@PathVariable String scheduleId, HttpServletRequest httpServletRequest) {
        String userId = (String ) httpServletRequest.getAttribute("userId");
        return scheduleService.verifySchedule(userId, scheduleId);
    }
}
