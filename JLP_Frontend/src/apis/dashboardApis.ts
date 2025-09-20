import { apiService } from "./api-config"

// API Response Interfaces
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    result: T;
}

export interface OverviewData {
    totalRevenue: number;
    totalUsers: number;
    totalCourses: number;
    totalTeachers: number;
    revenueGrowth: number;
    userGrowth: number;
    courseGrowth: number;
    teacherGrowth: number;
}

export interface Teacher {
    teacherId: string;
    fullName: string;
    avatar: string;
    totalCourses: number;
    totalLearner: number;
    rating: number;
    revenue: number;
}

export interface Course {
    courseId: string;
    title: string;
    teacher: string;
    totalLearner: number;
    rating: number;
    revenue: number;
}

export interface Transaction {
    transactionId: string;
    userId: string;
    fullName: string;
    avatar: string;
    title: string;
    amount: number;
    date: string;
    status: string;
}

// Update these interfaces to match the API response structure
export interface EnrollmentActivityItem {
    month: string;
    newEnrollments: number;
    completedEnrollments: number;
}

export interface RevenueItem {
    month: string;
    revenue: number;
}

export type EnrollmentActivity = EnrollmentActivityItem[];
export type Revenue = RevenueItem[]

// overview
export const overviewData = async (): Promise<ApiResponse<OverviewData>> => {
    const response = await apiService.get("/dashboard/overview")
    return response.data
}

// top-teachers
export const topTeachersData = async (): Promise<ApiResponse<Teacher[]>> => {
    const response = await apiService.get("/dashboard/top-teachers")
    return response.data
}

// top-courses
export const topCoursesData = async (): Promise<ApiResponse<Course[]>> => {
    const response = await apiService.get("/dashboard/top-courses")
    return response.data
}

// recent-transactions
export const recentTransactionsData = async (): Promise<ApiResponse<Transaction[]>> => {
    const response = await apiService.get("/dashboard/recent-transactions")
    return response.data
}

// enrollment activity
export const enrollmentActivityData = async (): Promise<ApiResponse<EnrollmentActivity>> => {
    const response = await apiService.get("/dashboard/enrollment-activity")
    return response.data
}

// revenue
export const revenueData = async (): Promise<ApiResponse<Revenue>> => {
    const response = await apiService.get("/dashboard/revenue")
    return response.data
}