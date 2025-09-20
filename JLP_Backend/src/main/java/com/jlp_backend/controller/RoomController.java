package com.jlp_backend.controller;

import com.jlp_backend.dto.request.RoomRequest;
import com.jlp_backend.dto.response.*;
import com.jlp_backend.service.RoomService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
public class RoomController {
    private final Logger logger = LoggerFactory.getLogger(RoomController.class);
    private final RoomService roomService;

    @GetMapping("/teacher")
    public ResponseEntity<ApiResponse<List<RoomsResponse>>> getAllRoomsByTeacher(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        List<RoomsResponse> roomsRespons = roomService.getAllRoomsByTeacher(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all rooms successfully", roomsRespons));
    }

    @GetMapping("/learner")
    public ResponseEntity<ApiResponse<List<LearnerRoomsResponse>>> getAllRoomsByLearner(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        logger.info("User ID extracted from token: {}", userId);
        List<LearnerRoomsResponse> learnerRoomsRespons = roomService.getAllRoomsByLearner(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get all rooms successfully", learnerRoomsRespons));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RoomResponse>> createRoom(@RequestBody @Valid RoomRequest request, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        RoomResponse roomResponse = roomService.createRoom(request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Room created successfully", roomResponse));
    }

    @GetMapping("/{roomId}")
    public ResponseEntity<ApiResponse<RoomResponse>> getRoomById(@PathVariable String roomId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        RoomResponse roomResponse = roomService.getRoomById(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get room successfully", roomResponse));
    }

    @GetMapping("meetings/{roomId}")
    public ResponseEntity<ApiResponse<List<MeetingResponse>>> getOnlineRoomId(@PathVariable String roomId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        List<MeetingResponse> meetingsResponse = roomService.getMeetingsInfo(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Get room successfully", meetingsResponse));
    }

    @DeleteMapping("/{roomId}")
    public ResponseEntity<ApiResponse<Void>> deleteRoom(@PathVariable String roomId, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        roomService.deleteRoom(roomId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Room deleted successfully", null));
    }


}
