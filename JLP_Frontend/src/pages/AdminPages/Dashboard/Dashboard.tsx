import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import {
  ArrowUpRight,
  BookOpen,
  DollarSign,
  GraduationCap,
  Loader2,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Avatar, AvatarImage } from "../../../components/ui/avatar";
import { Badge } from "../../../components/ui/badge";
import { RevenueChart } from "../Dashboard/revenue-chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import {
  overviewData,
  topTeachersData,
  topCoursesData,
  recentTransactionsData,
  enrollmentActivityData,
  revenueData,
} from "../../../apis/dashboardApis";
import type {
  Course,
  OverviewData,
  Teacher,
  Transaction,
  EnrollmentActivity,
  Revenue,
} from "../../../apis/dashboardApis";
import { showErrorToast } from "../../../utils/toast";
import { EnrollmentActivityChart } from "./enrollment-activity-chart";

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [enrollmentActivity, setEnrollmentActivity] =
    useState<EnrollmentActivity | null>(null);
  const [revenue, setRevenue] = useState<Revenue | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel
      const [
        overviewRes,
        teachersRes,
        coursesRes,
        transactionsRes,
        enrollmentActivity,
        revenueRes,
      ] = await Promise.all([
        overviewData(),
        topTeachersData(),
        topCoursesData(),
        recentTransactionsData(),
        enrollmentActivityData(),
        revenueData(),
      ]);

      if (overviewRes.success) setOverview(overviewRes.result);
      if (teachersRes.success) setTeachers(teachersRes.result);
      if (coursesRes.success) setCourses(coursesRes.result);
      if (transactionsRes.success) setTransactions(transactionsRes.result);
      if (enrollmentActivity.success)
        setEnrollmentActivity(enrollmentActivity.result);
      if (revenueRes.success) setRevenue(revenueRes.result);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      showErrorToast("Failed to load dashboard data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
        <span className="ml-2 text-lg">Loading dashboard data...</span>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">
          Failed to load dashboard data. Please try again later.
          <Button
            onClick={fetchDashboardData}
            variant="outline"
            className="ml-4 text-xs"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Overview of your platform's performance and analytics
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border border-gray-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Revenue
                </p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-800">
                    {overview.totalRevenue.toLocaleString()} VND
                  </h3>
                  <Badge
                    variant="outline"
                    className="ml-2 bg-green-50 text-green-600 border-green-200 flex items-center gap-1"
                  >
                    <ArrowUpRight className="h-3 w-3" />+
                    {overview.revenueGrowth}%
                  </Badge>
                </div>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Users</p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-800">
                    {overview.totalUsers.toLocaleString()}
                  </h3>
                  <Badge
                    variant="outline"
                    className="ml-2 bg-green-50 text-green-600 border-green-200 flex items-center gap-1"
                  >
                    <ArrowUpRight className="h-3 w-3" />+{overview.userGrowth}%
                  </Badge>
                </div>
              </div>
              <div className="bg-indigo-100 p-3 rounded-full">
                <Users className="h-5 w-5 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Courses
                </p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-800">
                    {overview.totalCourses.toLocaleString()}
                  </h3>
                  <Badge
                    variant="outline"
                    className="ml-2 bg-green-50 text-green-600 border-green-200 flex items-center gap-1"
                  >
                    <ArrowUpRight className="h-3 w-3" />+{overview.courseGrowth}
                    %
                  </Badge>
                </div>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <BookOpen className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Teachers
                </p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-800">
                    {overview.totalTeachers.toLocaleString()}
                  </h3>
                  <Badge
                    variant="outline"
                    className="ml-2 bg-green-50 text-green-600 border-green-200 flex items-center gap-1"
                  >
                    <ArrowUpRight className="h-3 w-3" />+
                    {overview.teacherGrowth}%
                  </Badge>
                </div>
              </div>
              <div className="bg-amber-100 p-3 rounded-full">
                <GraduationCap className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="border border-gray-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex flex-col space-y-1">
              <CardTitle className="text-lg font-medium">
                Revenue Overview
              </CardTitle>
              <CardDescription>
                Monthly revenue for the current year
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-blue-50 text-blue-600 border-blue-200"
              >
                <TrendingUp className="h-3 w-3 mr-1" />+{overview.revenueGrowth}
                % from last year
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pl-2">
            <RevenueChart data={revenue} />
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex flex-col space-y-1">
              <CardTitle className="text-lg font-medium">
                Enrollment Activity
              </CardTitle>
              <CardDescription>
                New enrollments and completed enrollments over time
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-indigo-50 text-indigo-600 border-indigo-200"
              >
                <TrendingUp className="h-3 w-3 mr-1" />+{overview.userGrowth}%
                from last month
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pl-2">
            <EnrollmentActivityChart data={enrollmentActivity} />
          </CardContent>
        </Card>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="border border-gray-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex flex-col space-y-1">
              <CardTitle className="text-lg font-medium">
                Top Teachers
              </CardTitle>
              <CardDescription>
                Teachers with the highest revenue and students
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow className="hover:bg-gray-50/80">
                  <TableHead className="text-gray-700 font-semibold">
                    Teacher
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-center">
                    Courses
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-center">
                    Students
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-center">
                    Rating
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-right">
                    Revenue
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.map((teacher) => (
                  <TableRow
                    key={teacher.teacherId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border-2 border-gray-100 shadow-sm">
                          <AvatarImage
                            src={teacher.avatar || "/placeholder.svg"}
                            alt={teacher.fullName}
                          />
                        </Avatar>
                        <div className="font-medium text-gray-800">
                          {teacher.fullName}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {teacher.totalCourses}
                    </TableCell>
                    <TableCell className="text-center">
                      {teacher.totalLearner.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-600 border-amber-200"
                      >
                        ★ {teacher.rating}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {teacher.revenue.toLocaleString()} VND
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex flex-col space-y-1">
              <CardTitle className="text-lg font-medium">Top Courses</CardTitle>
              <CardDescription>
                Best performing courses by revenue and enrollment
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow className="hover:bg-gray-50/80">
                  <TableHead className="text-gray-700 font-semibold">
                    Course
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-center">
                    Students
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-center">
                    Rating
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-right">
                    Revenue
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((course) => (
                  <TableRow
                    key={course.courseId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium text-gray-800 line-clamp-1">
                            {course.title}
                          </div>
                          <div className="text-xs text-gray-500">
                            {course.teacher}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="text-center">
                      {course.totalLearner.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-600 border-amber-200"
                      >
                        ★ {course.rating}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {course.revenue.toLocaleString()} VND
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="border border-gray-100 shadow-sm mb-6">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex flex-col space-y-1">
            <CardTitle className="text-lg font-medium">
              Recent Transactions
            </CardTitle>
            <CardDescription>Latest purchases on the platform</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow className="hover:bg-gray-50/80">
                <TableHead className="text-gray-700 font-semibold">
                  User
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Course
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Amount
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Date
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow
                  key={transaction.transactionId}
                  className="hover:bg-blue-50/30 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 border-2 border-gray-100 shadow-sm">
                        <AvatarImage
                          src={transaction.avatar || "/placeholder.svg"}
                          alt={transaction.fullName}
                        />
                      </Avatar>
                      <div className="font-medium text-gray-800">
                        {transaction.fullName}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell
                    className="max-w-[200px] truncate"
                    title={transaction.title}
                  >
                    {transaction.title}
                  </TableCell>
                  <TableCell className=" font-medium">
                    {transaction.amount.toLocaleString()} VND
                  </TableCell>
                  <TableCell className=" text-gray-500">
                    {new Date(transaction.date).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>
                    {transaction.status === "SUCCESS" ? (
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-600 border-green-200"
                      >
                        Paid
                      </Badge>
                    ) : transaction.status === "Pending" ? (
                      <Badge
                        variant="outline"
                        className="bg-yellow-50 text-yellow-600 border-yellow-200"
                      >
                        Pending
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-red-50 text-red-600 border-red-200"
                      >
                        Canceled
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default Dashboard;
