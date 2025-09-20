package com.jlp_backend.service;

import com.jlp_backend.dto.response.*;
import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Teacher;
import com.jlp_backend.entity.Transaction;
import com.jlp_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.Month;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final RoomRepository roomRepository;

    public OverviewResponse getOverview() {
        // Get values with null handling
        Long totalRevenueObj = transactionRepository.getTotalRevenue();
        long totalRevenue = totalRevenueObj != null ? totalRevenueObj : 0L;
        long totalUsers = userRepository.count();
        long totalCourses = courseRepository.count();
        long totalTeachers = teacherRepository.count();

        // Handle null values from growth calculations
        Float revenueGrowth = transactionRepository.getRevenueGrowth();
        Float userGrowth = userRepository.getUserGrowth();
        Float courseGrowth = courseRepository.getCourseGrowth();
        Float teacherGrowth = teacherRepository.getTeacherGrowth();

        // Provide default values (0.0f) when null is returned
        float revenueGrowthVal = revenueGrowth != null ? revenueGrowth : 0.0f;
        float userGrowthVal = userGrowth != null ? userGrowth : 0.0f;
        float courseGrowthVal = courseGrowth != null ? courseGrowth : 0.0f;
        float teacherGrowthVal = teacherGrowth != null ? teacherGrowth : 0.0f;

        return new OverviewResponse(totalRevenue, totalUsers, totalCourses, totalTeachers,
                revenueGrowthVal, userGrowthVal, courseGrowthVal, teacherGrowthVal);
    }

    public List<TopTeacherResponse> getTopTeachers() {
        List<Object[]> results = teacherRepository.findTopTeachers(PageRequest.of(0, 5)).getContent();
        return results.stream().map(result -> {
            Teacher teacher = (Teacher) result[0];
            Long courseCount = (Long) result[1];
            Double avgRating = (Double) result[2];
            Long totalRevenue = (Long) result[3];
            Long studentCount = (Long) result[4];
            return new TopTeacherResponse(
                    teacher.getTeacherId(),
                    teacher.getUser().getFullName().toString(),
                    teacher.getUser().getAvatarUrl(),
                    courseCount.intValue(),
                    studentCount.intValue(),
                    avgRating != null ? avgRating.floatValue() : 0.0f,
                    totalRevenue != null ? totalRevenue.intValue() : 0
            );
        }).collect(Collectors.toList());
    }

    public List<TopCourseResponse> getTopCourses() {
        List<Object[]> results = courseRepository.findTopCourses(PageRequest.of(0, 5)).getContent();
        return results.stream().map(result -> {
            Course course = (Course) result[0];
            Long enrollmentCount = (Long) result[1];
            Double avgRating = (Double) result[2];
            Long totalRevenue = (Long) result[3];
            return new TopCourseResponse(
                    course.getCourseId(),
                    course.getTitle(),
                    course.getTeacher().getUser().getFullName().toString(),
                    enrollmentCount.intValue(),
                    avgRating != null ? avgRating.floatValue() : 0.0f,
                    totalRevenue != null ? totalRevenue.intValue() : 0
            );
        }).collect(Collectors.toList());
    }

    public List<RecentTransaction> getRecentTransactions() {
        List<Transaction> transactions = transactionRepository.findRecentTransactions(PageRequest.of(0, 5)).getContent();
        return transactions.stream().map(t -> new RecentTransaction(
                t.getTransactionId(),
                t.getUser().getUserId(),
                t.getUser().getFullName().toString(),
                t.getUser().getAvatarUrl(),
                courseRepository.findById(t.getCourseId())
                        .map(Course::getTitle)
                        .orElse("Unknown Course"),
                t.getAmount(),
                Date.from(t.getCreatedAt().atZone(ZoneId.systemDefault()).toInstant()),
                t.getStatus()
        )).collect(Collectors.toList());
    }

    public List<CourseEnrollmentActivityResponse> getEnrollmentActivity() {
        LocalDateTime oneYearAgo = LocalDateTime.now().minusMonths(12);
        List<Object[]> results = roomRepository.getEnrollmentActivityByMonth(oneYearAgo);
        return results.stream().map(result -> {
            String month = (String) result[0];
            Long newEnrollments = (Long) result[1];
            Long completedEnrollments = (Long) result[2];
            if (month == null) {
                System.out.println("Null month value encountered in getEnrollmentActivity");
                return null;
            }
            return new CourseEnrollmentActivityResponse(
                    Month.of(Integer.parseInt(month.split("-")[1])).getDisplayName(TextStyle.SHORT, Locale.US),
                    newEnrollments != null ? newEnrollments.intValue() : 0,
                    completedEnrollments != null ? completedEnrollments.intValue() : 0
            );
        }).filter(Objects::nonNull).collect(Collectors.toList());
    }

    public List<RevenueResponse> getRevenue() {
        LocalDateTime oneYearAgo = LocalDateTime.now().minusMonths(12);
        List<Object[]> results = transactionRepository.getRevenueByMonth(oneYearAgo);
        return results.stream().map(result -> {
            String month = (String) result[0];
            Number revenue = (Number) result[1]; // Handle BigDecimal or Long
            if (month == null) {
                System.out.println("Null month value encountered in getRevenue");
                return null;
            }
            return new RevenueResponse(
                    Month.of(Integer.parseInt(month.split("-")[1])).getDisplayName(TextStyle.SHORT, Locale.US),
                    revenue != null ? revenue.intValue() : 0
            );
        }).filter(Objects::nonNull).collect(Collectors.toList());
    }
}
