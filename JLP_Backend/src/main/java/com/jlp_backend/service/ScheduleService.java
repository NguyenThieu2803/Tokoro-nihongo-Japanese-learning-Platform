package com.jlp_backend.service;

import com.jlp_backend.dto.ScheduleDto;
import com.jlp_backend.dto.response.ApiResponse;
import com.jlp_backend.dto.response.VerifyScheduleResponse;
import com.jlp_backend.entity.*;
import com.jlp_backend.event.ScheduleReminderEvent;
import com.jlp_backend.repository.LearnerRepository;
import com.jlp_backend.repository.RoomRepository;
import com.jlp_backend.repository.ScheduleRepository;
import com.jlp_backend.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final RoomRepository roomRepository;
    private final TeacherRepository teacherRepository;
    private final LearnerRepository learnerRepository;
    private final ApplicationEventPublisher eventPublisher;
    /**
     * Lấy lịch dạy của giáo viên theo teacherId
     */
    public List<ScheduleDto> getTeacherSchedules(String userId) {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));

        return scheduleRepository.findActiveSchedulesByTeacher(teacher)
                .stream()
                .map(this::convertToDto)
                .toList();
    }


    /**
     * Lấy lịch học của học viên theo learnerId
     */
    public List<ScheduleDto> getLearnerSchedules(String userId) {
        Learner learner = learnerRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Learner not found"));

        // Retrieve all rooms associated with the learner
        return roomRepository.findByLearner(learner)
                .stream()
                .flatMap(room -> scheduleRepository.findByRoom(room)
                        .stream()
                        .map(schedule -> convertToDto(schedule, room))) // Map each schedule to ScheduleDto
                .toList();
    }

    /**
     * Lấy lịch học theo scheduleId
     */
    public String getScheduleById(String scheduleId) {
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new IllegalArgumentException("Schedule not found"));
        return schedule.getEndTime().toString();
    }

    /**
     * Xác thực lịch học
     */
    public ApiResponse<VerifyScheduleResponse> verifySchedule(String userId, String scheduleId) {
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new IllegalArgumentException("Schedule not found"));

        boolean isTeacher = schedule.getRoom().getCourse().getTeacher().getUser().getUserId().equals(userId);
        boolean isLearner = schedule.getRoom().getLearner().getUser().getUserId().equals(userId);

        if (!isTeacher && !isLearner) {
            return new ApiResponse<>(false, "You are not authorized to verify this schedule", null);
        }

        String username;
        String _userId;
        if (isTeacher) {
            username = schedule.getRoom().getCourse().getTeacher().getUser().getFullName().toString();
            _userId = schedule.getRoom().getCourse().getTeacher().getUser().getUserId();
        } else {
            username = schedule.getRoom().getLearner().getUser().getFullName().toString();
            _userId = schedule.getRoom().getLearner().getUser().getUserId();
        }

        return new ApiResponse<>(true, "Verify schedule successfully", new VerifyScheduleResponse(
                _userId,
                username,
                schedule.getRoom().getMeetingRoomId()
        ));
    }

    @Scheduled(cron = "0 0 * * * *")
    public void sendScheduleReminders() {
        LocalDateTime now = LocalDateTime.now();
        // Tìm các lịch học bắt đầu trong khoảng 1 giờ tới (ví dụ)
        LocalDateTime reminderTime = now.plusHours(1);

        List<Schedule> upcomingSchedules = scheduleRepository.findSchedulesStartingSoon(now, reminderTime);

        for (Schedule schedule : upcomingSchedules) {
            Room room = schedule.getRoom();
            Course course = room.getCourse();

            // Gửi nhắc nhở cho học viên
            User learnerUser = room.getLearner().getUser();
            eventPublisher.publishEvent(new ScheduleReminderEvent(this, learnerUser, schedule, course));

            // Gửi nhắc nhở cho giáo viên
            User teacherUser = course.getTeacher().getUser();
            eventPublisher.publishEvent(new ScheduleReminderEvent(this, teacherUser, schedule, course));
        }
    }

    /**
     * Chuyển từ Schedule sang ScheduleDto cho giáo viên
     */
    private ScheduleDto convertToDto(Schedule schedule) {
        return ScheduleDto.builder()
                .scheduleId(schedule.getScheduleId())
                .courseTitle(schedule.getRoom().getCourse().getTitle())
                .startTime(schedule.getStartTime())
                .endTime(schedule.getEndTime())
                .teacherName(getUserName(schedule.getRoom().getCourse().getTeacher().getUser()))
                .learnerName(getUserName(schedule.getRoom().getLearner().getUser()))
                .meetingRoomId(null)
                .build();
    }

    /**
     * Chuyển từ Schedule sang ScheduleDto cho học viên (có thông tin room)
     */
    private ScheduleDto convertToDto(Schedule schedule, Room room) {
        return ScheduleDto.builder()
                .scheduleId(schedule.getScheduleId())
                .courseTitle(schedule.getRoom().getCourse().getTitle())
                .startTime(schedule.getStartTime())
                .endTime(schedule.getEndTime())
                .teacherName(getUserName(room.getCourse().getTeacher().getUser()))
                .learnerName(getUserName(room.getLearner().getUser()))
                .meetingRoomId(null)
                .build();
    }

    /**
     * Get teacher name
     */
    private String getUserName(User user) {
        return user.getFirstName() + " " + user.getLastName();
    }
}
