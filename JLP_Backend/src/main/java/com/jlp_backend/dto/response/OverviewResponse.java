package com.jlp_backend.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class OverviewResponse {
    long totalRevenue;
    long totalUsers;
    long totalCourses;
    long totalTeachers;
    float revenueGrowth;
    float userGrowth;
    float courseGrowth;
    float teacherGrowth;
}
