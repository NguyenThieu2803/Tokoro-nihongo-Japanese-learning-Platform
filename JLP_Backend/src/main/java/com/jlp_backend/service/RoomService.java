package com.jlp_backend.service;


import com.jlp_backend.dto.SystemHolidayDto;
import com.jlp_backend.dto.request.RoomRequest;
import com.jlp_backend.dto.response.LearnerRoomsResponse;
import com.jlp_backend.dto.response.MeetingResponse;
import com.jlp_backend.dto.response.RoomResponse;
import com.jlp_backend.dto.response.RoomsResponse;
import com.jlp_backend.entity.*;
import com.jlp_backend.enums.CalendarType;
import com.jlp_backend.enums.MeetingStatus;
import com.jlp_backend.event.CourseEnrollmentEvent;
import com.jlp_backend.repository.*;
import com.jlp_backend.util.DateConverterUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.DateTimeException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
public class RoomService {
    private final TeacherRepository teacherRepository;
    private final LearnerRepository learnerRepository;
    private final CourseRepository courseRepository;
    private final RoomRepository roomRepository;
    private final ScheduleRepository scheduleRepository;
    private final UserRepository userRepository;
    private final SystemHolidayRepository systemHolidayRepository;
    private final ApplicationEventPublisher eventPublisher;
    private static final Logger logger = LoggerFactory.getLogger(RoomService.class);

    public List<RoomsResponse> getAllRoomsByTeacher(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Teacher teacher = teacherRepository.findByUser(user)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));
        List<Room> rooms = roomRepository.findByCourseTeacher(teacher);

        // Return empty list instead of throwing an exception
        return rooms.stream()
                .map(room -> new RoomsResponse(
                        room.getRoomId(),
                        room.getLearner().getUser().getUserId(),
                        room.getCourse().getTitle(),
                        getUserName(room.getLearner().getUser()),
                        room.getStartDate(),
                        room.getEndDate()
                ))
                .toList();
    }

    public List<LearnerRoomsResponse> getAllRoomsByLearner(String userId) {
        Learner learner = findLearner(userId);
        List<Room> rooms = roomRepository.findByLearner(learner);

        // Return empty list instead of throwing an exception
        return rooms.stream()
                .map(room -> new LearnerRoomsResponse(
                        room.getRoomId(),
                        room.getCourse().getTeacher().getUser().getUserId(),
                        room.getCourse().getTitle(),
                        getUserName(room.getCourse().getTeacher().getUser()),
                        room.getStartDate(),
                        room.getEndDate()
                ))
                .toList();
    }

    @Transactional
    public RoomResponse createRoom(RoomRequest request) {
        Course course = findCourse(request.getCourseId());
        Learner learner = findLearner(request.getLearnerId());

        LocalDate startDate = calculateStartDate(course);
        LocalDate endDate = calculateEndDate(course, startDate);

        // Get holidays for all years that the course might span
        List<LocalDate> solarHolidays = getSolarHolidays(startDate.getYear(), endDate.getYear());
        Room room = createAndSaveRoom(course, learner, startDate, endDate);
        createAndSaveSchedules(room, course, startDate, solarHolidays);

        eventPublisher.publishEvent(new CourseEnrollmentEvent(this,
                course.getTeacher().getUser(),
                learner.getUser(),
                course));
        return buildRoomResponse(room);
    }

    public RoomResponse getRoomById(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));

        return new RoomResponse(
                room.getRoomId(),
                room.getLearner().getUser().getUserId(),
                room.getCourse().getTeacher().getUser().getUserId(),
                room.getCourse().getCourseId(),
                room.getLearner().getUser().getEmail(),
                room.getCourse().getTeacher().getUser().getEmail(),
                getUserName(room.getLearner().getUser()),
                getUserName(room.getCourse().getTeacher().getUser()),
                room.getCourse().getTitle(),
                room.getStartDate(),
                room.getEndDate()
        );
    }

    public List<MeetingResponse> getMeetingsInfo(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));

        Course course = room.getCourse();
        if (course == null) {
            throw new IllegalArgumentException("Course not found for this room");
        }

        LocalDateTime now = LocalDateTime.now();

        // Get all schedules by course
        List<Schedule> schedules = scheduleRepository.findByRoom(room);

        // Handle case when no schedules are found
        if (schedules.isEmpty()) {
            return List.of();
        }

        return schedules.stream()
                .map(schedule -> {
                    MeetingResponse response = new MeetingResponse();
                    response.setScheduleId(schedule.getScheduleId());
                    response.setTitle(course.getTitle());
                    response.setStartTime(schedule.getStartTime());
                    response.setEndTime(schedule.getEndTime());
                    response.setMeetingRoomId(room.getMeetingRoomId());

                    // Determine schedules
                    if (now.isAfter(schedule.getEndTime())) {
                        response.setStatus(MeetingStatus.COMPLETED);
                    } else if (now.isAfter(schedule.getStartTime().minusMinutes(15)) &&
                            now.isBefore(schedule.getEndTime())) {
                        response.setStatus(MeetingStatus.IN_PROGRESS);
                    } else {
                        response.setStatus(MeetingStatus.UPCOMING);
                    }

                    return response;
                })
                // Sort by time
                .sorted(Comparator.comparing(MeetingResponse::getStartTime))
                .toList();
    }

    @Transactional
    public void deleteRoom(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));
        roomRepository.delete(room);
    }

    // Helper method
    private String getUserName(User user) {
        if (user.getLastName() != null && user.getFirstName() != null) {
            return user.getFirstName() + " " + user.getLastName();
        } else {
            return user.getEmail();
        }
    }


    private Course findCourse(String courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
    }

    private Learner findLearner(String learnerId) {
        return learnerRepository.findByUser_UserId(learnerId)
                .orElseThrow(() -> new IllegalArgumentException("Learner not found"));
    }

    private List<LocalDate> getSolarHolidays(int startYear, int endYear) {
        List<SystemHoliday> holidays = systemHolidayRepository.findAll();

        Set<LocalDate> result = new HashSet<>();
        List<SystemHolidayDto> lunarHolidays = new ArrayList<>();

        for (SystemHoliday holiday : holidays) {
            // 1. If holidays have vacationDate
            if (holiday.getVacationDate() != null) {
                result.add(holiday.getVacationDate());
                continue;
            }

            // 2. If SOLAR recurring holiday
            if (holiday.getCalendarType() == CalendarType.SOLAR) {
                for (int year = startYear; year <= endYear; year++) {
                    try {
                        LocalDate solarDate = LocalDate.of(year, holiday.getMonth(), holiday.getDay());
                        result.add(solarDate);
                    } catch (DateTimeException e) {
                        logger.warn("Invalid solar date {}/{} for year {}", holiday.getDay(), holiday.getMonth(), year);
                    }
                }
                continue;
            }

            // 3. If LUNAR => push into list to send convertUtil
            if (holiday.getCalendarType() == CalendarType.LUNAR) {
                lunarHolidays.add(new SystemHolidayDto(
                        holiday.getId(),
                        holiday.getDay(),
                        holiday.getMonth(),
                        null,
                        holiday.getDescription(),
                        holiday.getCalendarType()
                ));
            }
        }

        if (!lunarHolidays.isEmpty()) {
            List<Integer> years = IntStream.rangeClosed(startYear, endYear).boxed().toList();
            List<LocalDate> converted = DateConverterUtil.convertToSolarDatesForYears(lunarHolidays, years);
            result.addAll(converted);
        }

        return new ArrayList<>(result);
    }

    private LocalDate calculateStartDate(Course course) {
        LocalDate today = LocalDate.now();
        LocalDate currentWeekMonday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

        // Lấy danh sách các ngày trong tuần từ SampleSchedules và sắp xếp
        List<DayOfWeek> scheduledDays = course.getSampleSchedules().stream()
                .map(SampleSchedule::getDayOfWeek)
                .sorted(Comparator.naturalOrder())
                .toList();

        if (scheduledDays.isEmpty()) {
            throw new IllegalStateException("No sample schedules found");
        }

        // Tìm ngày học gần nhất sau hôm nay trong tuần này
        LocalDate startDate = null;
        for (DayOfWeek scheduledDay : scheduledDays) {
            LocalDate potentialStartDate = currentWeekMonday.plusDays(scheduledDay.getValue() - 1);
            if (potentialStartDate.isAfter(today)) { // Chỉ lấy ngày sau hôm nay
                startDate = potentialStartDate;
                break;
            }
        }

        // Nếu không tìm thấy ngày nào sau hôm nay, lấy ngày đầu tiên của tuần sau
        if (startDate == null) {
            DayOfWeek earliestDay = scheduledDays.get(0);
            startDate = currentWeekMonday.plusWeeks(1).plusDays(earliestDay.getValue() - 1);
        }

        return startDate;
    }

    private LocalDate calculateEndDate(Course course, LocalDate startDate) {
        int durationWeeks = course.getDurationWeeks();

        DayOfWeek earliestDay = course.getSampleSchedules().stream()
                .map(SampleSchedule::getDayOfWeek)
                .min(Comparator.naturalOrder())
                .orElseThrow();

        DayOfWeek maxDay = course.getSampleSchedules().stream()
                .map(SampleSchedule::getDayOfWeek)
                .max(Comparator.naturalOrder())
                .orElseThrow();

        return startDate.plusWeeks(durationWeeks - 1).plusDays(maxDay.getValue() - earliestDay.getValue());
    }

    private Room createAndSaveRoom(Course course, Learner learner, LocalDate startDate, LocalDate endDate) {
        Room room = new Room();
        room.setCourse(course);
        room.setLearner(learner);
        room.setStartDate(startDate);
        room.setEndDate(endDate);
        room.setMeetingRoomId(UUID.randomUUID().toString().replace("-", "").substring(0, 8));
        room.setIsActive(true);
        return roomRepository.save(room);
    }

    private void createAndSaveSchedules(Room room, Course course, LocalDate startDate, List<LocalDate> solarHolidays) {
        List<Schedule> schedules = new ArrayList<>();
        int durationWeeks = course.getDurationWeeks();
        LocalDate currentWeekMonday = startDate.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

        List<SampleSchedule> sampleSchedules = course.getSampleSchedules().stream()
                .sorted(Comparator.comparing(SampleSchedule::getDayOfWeek))
                .toList();

        for (int week = 0; week < durationWeeks; week++) {
            LocalDate weekMonday = currentWeekMonday.plusWeeks(week);
            for (SampleSchedule sampleSchedule : sampleSchedules) {
                LocalDate date = weekMonday.plusDays(sampleSchedule.getDayOfWeek().getValue() - 1);

                // Chỉ tạo lịch từ ngày bắt đầu trở đi
                if (date.isBefore(startDate)) {
                    continue;
                }

                // Skip holidays
                if (solarHolidays.contains(date)) {
                    continue;
                }

                LocalDateTime startTime = LocalDateTime.of(date, sampleSchedule.getStartTime());
                LocalDateTime endTime = LocalDateTime.of(date, sampleSchedule.getEndTime());

                Schedule schedule = new Schedule();
                schedule.setRoom(room);
                schedule.setStartTime(startTime);
                schedule.setEndTime(endTime);
                schedules.add(schedule);
            }
        }

        scheduleRepository.saveAll(schedules);
    }

    private RoomResponse buildRoomResponse(Room room) {
        return new RoomResponse(
                room.getRoomId(),
                room.getLearner().getUser().getUserId(),
                room.getCourse().getTeacher().getUser().getUserId(),
                room.getCourse().getCourseId(),
                room.getLearner().getUser().getEmail(),
                room.getCourse().getTeacher().getUser().getEmail(),
                getUserName(room.getLearner().getUser()),
                getUserName(room.getCourse().getTeacher().getUser()),
                room.getCourse().getTitle(),
                room.getStartDate(),
                room.getEndDate()
        );
    }

}

