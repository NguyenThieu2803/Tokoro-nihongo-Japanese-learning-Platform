package com.jlp_backend.service;

import com.jlp_backend.dto.request.CourseRequest;
import com.jlp_backend.dto.request.SampleScheduleRequest;
import com.jlp_backend.dto.response.CourseResponse;
import com.jlp_backend.dto.response.CourseResponseHistory;
import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.SampleSchedule;
import com.jlp_backend.enums.FileType;
import com.jlp_backend.repository.CourseRepository;
import com.jlp_backend.repository.RoomRepository;
import com.jlp_backend.repository.TeacherRepository;
import com.jlp_backend.util.FileUploadUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final CloudinaryService cloudinaryService;
    private final RoomRepository roomRepository;

    @Transactional
    public void createCourse(CourseRequest request, String userId) throws IOException {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));

        String imageUrl = null;
        if (request.getImageFile() != null && !request.getImageFile().isEmpty()) {
            try {
                Map<String, Object> uploadResult = cloudinaryService.uploadFile(request.getImageFile(), null, FileType.IMAGE);
                imageUrl = (String) uploadResult.get("url");
                if (imageUrl == null || imageUrl.isEmpty()) {
                    throw new IllegalArgumentException("Image upload failure!");
                }
            } catch (IOException e) {
                throw new IllegalArgumentException("Failed to upload image", e);
            }
        }

        Course course = new Course();
        course.setTitle(request.getTitle());
        course.setBenefits(request.getBenefits());
        course.setDescription(request.getDescription());
        course.setIntroUrl(imageUrl);
        course.setPrice(request.getPrice());
        course.setDurationWeeks(request.getDurationWeeks());
        course.setTeacher(teacher);

        // Process sample schedules
        List<SampleSchedule> sampleSchedules = new ArrayList<>();
        if (request.getSchedules() != null) {
            for (SampleScheduleRequest sampleScheduleRequest : request.getSchedules()) {
                SampleSchedule sampleSchedule = new SampleSchedule();

                // Parse day of week and times
                DayOfWeek dayOfWeek = DayOfWeek.valueOf(String.valueOf(sampleScheduleRequest.getDayOfWeek()));
//                Date startTime = sampleScheduleRequest.getStartTime();
//                Date endTime = sampleScheduleRequest.getEndTime();

                sampleSchedule.setDayOfWeek(dayOfWeek);
                LocalTime startTimeLocal = sampleScheduleRequest.getStartTime().toInstant().atZone(ZoneId.systemDefault()).toLocalTime();
                LocalTime endTimeLocal = sampleScheduleRequest.getEndTime().toInstant().atZone(ZoneId.systemDefault()).toLocalTime();

                sampleSchedule.setStartTime(startTimeLocal);
                sampleSchedule.setEndTime(endTimeLocal);
                sampleSchedules.add(sampleSchedule);
                course.getSampleSchedules().add(sampleSchedule);
            }
        }
        
        course.setSampleSchedules(sampleSchedules);
        courseRepository.save(course);
    }

    @Transactional
    public void updateCourse(CourseRequest request, String userId) throws IOException {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));

        // Find the course to update
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        // Process image
        String imageUrl = request.getIntroUrl();
        if (imageUrl == null && request.getImageFile() != null && !request.getImageFile().isEmpty()) {
            // Delete old image if exists
            if (course.getIntroUrl() != null) {
                String oldPublicId = FileUploadUtil.extractPublicId(course.getIntroUrl());
                cloudinaryService.deleteFile(oldPublicId, FileType.IMAGE);
            }
            // Upload new image
            Map<String, Object> uploadResult = cloudinaryService.uploadFile(request.getImageFile(), null, FileType.IMAGE);
            imageUrl = (String) uploadResult.get("url");
            if (imageUrl == null || imageUrl.isEmpty()) {
                throw new IllegalArgumentException("Image upload failure!");
            }
        }

        // Update course fields
        course.setTitle(request.getTitle());
        course.setBenefits(request.getBenefits());
        course.setDescription(request.getDescription());
        course.setIntroUrl(imageUrl != null ? imageUrl : course.getIntroUrl());
        course.setPrice(request.getPrice());
        course.setDurationWeeks(request.getDurationWeeks());
        course.setTeacher(teacher);

        // Clear old sample schedules
        course.getSampleSchedules().clear();

        // Add new sample schedules
        if (request.getSchedules() != null) {
            for (SampleScheduleRequest sampleScheduleRequest : request.getSchedules()) {
                SampleSchedule sampleSchedule = new SampleSchedule();
                
                // Parse day of week and times
                String dayOfWeek = sampleScheduleRequest.getDayOfWeek();
                LocalTime startTimeLocal = sampleScheduleRequest.getStartTime().toInstant().atZone(ZoneId.systemDefault()).toLocalTime();
                LocalTime endTimeLocal = sampleScheduleRequest.getEndTime().toInstant().atZone(ZoneId.systemDefault()).toLocalTime();
                // Set the sample schedule
                sampleSchedule.setDayOfWeek(DayOfWeek.valueOf(dayOfWeek));
                sampleSchedule.setStartTime(startTimeLocal);
                sampleSchedule.setEndTime(endTimeLocal);
                
                course.getSampleSchedules().add(sampleSchedule);
            }
        }

        courseRepository.save(course);
    }

    public List<CourseResponse> getAllCourses(String userId) {
        // Find the teacher associated with the user
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));

        // Get all courses for the teacher
        List<Course> courses = courseRepository.findByTeacherAndDeletedFalse(teacher);

        // Map each Course to a CourseResponse
        return courses.stream()
                .map(course -> new CourseResponse(
                        course.getCourseId(),
                        course.getTitle(),
                        course.getBenefits(),
                        course.getDescription(),
                        course.getIntroUrl(),
                        course.getPrice(),
                        course.getDurationWeeks(),
                        course.getSampleSchedules()
                ))
                .toList();
    }

    public CourseResponse getCourseById(String courseId, String userId) {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        // Check if the course belongs to this teacher
        if (!course.getTeacher().equals(teacher)) {
            throw new IllegalArgumentException("You do not have permission to access this course");
        }

        // Get the sample schedules from the course
        List<SampleSchedule> sampleSchedules = course.getSampleSchedules();

        // Create and return CourseResponse
        return new CourseResponse(
                course.getCourseId(),
                course.getTitle(),
                course.getDescription(),
                course.getBenefits(),
                course.getIntroUrl(),
                course.getPrice(),
                course.getDurationWeeks(),
                sampleSchedules
        );
    }

    @Transactional
    public void deleteCourse(String userId, String courseId) {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));
        
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        
        // Check if the course belongs to the teacher
        if (!course.getTeacher().equals(teacher)) {
            throw new IllegalArgumentException("You do not have permission to access this course");
        }
        
        // Check if any room has this course with learners booked
        boolean isExistLearnerBooked = roomRepository.existsByCourseAndLearnerIsNotNull(course);
        if(isExistLearnerBooked) {
            course.setDeleted(true);
            course.setDeletedAt(LocalDateTime.now());
            courseRepository.save(course);
            return;
        }
        
        // Delete the course
        courseRepository.delete(course);
    }

// show all course đã mua
    public List<CourseResponseHistory> getAllCourses() {
        CourseResponseHistory courseResponse = new CourseResponseHistory();
        List<Room> rooms = roomRepository.findAll();
        List<Course> courses = new ArrayList<>();
        for (Room room : rooms) {
            Course course = room.getCourse();
            courseResponse.setUserId(room.getLearner().getUser().getUserId());
            courseResponse.setUserName(room.getLearner().getUser().getFirstName()+" "+room.getLearner().getUser().getLastName());
            courseResponse.setCreatedAt(room.getCreatedDate());
            courses.add(course);
        }
        List<CourseResponseHistory> courseResponseHistory = new ArrayList<>();
        for (Course course : courses) {
            courseResponse.setCourseId(course.getCourseId());
            courseResponse.setTitle(course.getTitle());
            courseResponse.setDescription(course.getDescription());
            courseResponse.setPrice(course.getPrice());
            courseResponseHistory.add(courseResponse);
        }
       return courseResponseHistory;

    }

//tìm kếm khóa học theo các điều kiện price, benefits, tiêu đề, dration

}
