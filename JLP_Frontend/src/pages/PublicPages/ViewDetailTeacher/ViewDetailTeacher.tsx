import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/ui/tabs";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import { CourseDetails } from "./CourseDetails";
import { getTeacherById } from "../../../apis/publicPortalApis";
import { Search } from "lucide-react";
import { Input } from "../../../components/ui/input";
import FeedbackSection from "./FeedBackSection";
import { Loader2 } from "lucide-react";

interface Teacher {
  teacherId: string;
  name: string;
  email: string;
  gender: string | null;
  phoneNumber: string | null;
  experience: string | null;
  avatarUrl: string;
  country: string | null;
  address: string | null;
  description: string | null;
  videoUrl: string | null;
  certificates: string[];
  expertises: string[];
}

interface Feedback {
  feedbackId: string;
  rating: number;
  comment: string;
  studentName: string;
  courseTitle: string;
  createdAt: string;
}

interface Schedule {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

interface Course {
  courseId: string;
  title: string;
  description: string;
  price: number;
  benefits: string;
  introUrl: string;
  durationWeeks: number;
  schedules: Schedule[];
  avgRating: number;
  numberOfBookings: number;
  feedbacks: Feedback[];
}

interface TeacherData {
  teacher: Teacher;
  courses: Course[];
}

export default function ViewDetailTeacher() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [teacherData, setTeacherData] = useState<TeacherData | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        if (!id) return;
        setLoading(true);
        const response = await getTeacherById(id);
        if (response.success) {
          // Sort courses by numberOfBookings and avgRating (descending)
          const sortedData = {
            ...response.result,
            courses: response.result.courses.sort((a: any, b: any) => {
              // First sort by numberOfBookings
              if (b.numberOfBookings !== a.numberOfBookings) {
                return b.numberOfBookings - a.numberOfBookings;
              }
              // Then by avgRating
              return b.avgRating - a.avgRating;
            }),
          };
          setTeacherData(sortedData);
        } else {
          setError(response.message || "Failed to fetch teacher data");
        }
      } catch (err) {
        setError("An error occurred while fetching teacher data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTeacherData();
  }, [id]);

  // Handle course click
  const handleCourseClick = (course: Course) => {
    setSelectedCourse(course);
  };

  // Close modal
  const handleCloseModal = () => {
    setSelectedCourse(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !teacherData) {
    return (
      <div className="container mx-auto p-4 flex justify-center items-center h-64">
        <div className="text-lg text-red-500">
          {error || "Failed to load teacher information"}
        </div>
      </div>
    );
  }

  const { teacher, courses } = teacherData;

  // Format expertises for display
  const formatExpertise = (expertise: string) => {
    return expertise
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // Filter courses based on search query
  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredCourses.length / pageSize);
  const paginatedCourses = filteredCourses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="bg-white rounded-lg shadow-sm p-6 w-full">
        {/* Teacher header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="relative">
            <img
              src={teacher.avatarUrl || "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"}
              alt={teacher.name}
              width={100}
              height={100}
              className="rounded-full border-2 border-gray-100 object-cover h-[100px] w-[100px]"
            />
          </div>

          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold">{teacher.name}</h1>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <span>PROFESSIONAL TEACHER</span>
                </div>
              </div>
            </div>

            <div className="mt-4 text-sm">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-y-2">
                <div>
                  <div className="text-gray-500">Country</div>
                  <div className="flex gap-2">
                    <span className="font-medium">
                      {teacher.country || "Not specified"}
                    </span>
                    {teacher.country && (
                      <Badge className="bg-cyan-500 text-white">Native</Badge>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Gender</div>
                  <div>{teacher.gender !== undefined ? (teacher.gender ? "Male" : "Female") : "Not specified"}</div>
                </div>
                <div>
                  <div className="text-gray-500">Phone Number</div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {teacher.phoneNumber || "Not available"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="about" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 mb-6">
            <TabsTrigger
              value="about"
              className="rounded-none px-4 py-2 data-[state=active]:border-b-2 data-[state=active]:border-red-500 data-[state=active]:shadow-none bg-transparent"
            >
              About Me
            </TabsTrigger>
            <TabsTrigger
              value="certificates"
              className="rounded-none px-4 py-2 data-[state=active]:border-b-2 data-[state=active]:border-red-500 data-[state=active]:shadow-none bg-transparent"
            >
              Certificates
            </TabsTrigger>
            <TabsTrigger
              value="expertise"
              className="rounded-none px-4 py-2 data-[state=active]:border-b-2 data-[state=active]:border-red-500 data-[state=active]:shadow-none bg-transparent"
            >
              Expertise
            </TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="mt-0">
            <div className="space-y-4">
              <div className="text-sm">
                {teacher.country && <p>From {teacher.country}</p>}
                {teacher.address && <p>Living in {teacher.address}</p>}
              </div>

              <div className="flex justify-between items-center pt-4">
                <h2 className="text-xl font-bold">About Me</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm mb-4">
                    {teacher.description || "No description available."}
                  </p>

                  <Button
                    className="w-full md:w-auto bg-blue-500 hover:bg-blue-600 text-white"
                    onClick={() => {
                      const subject = "Inquiry about your teaching services";
                      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=&cc=${teacher.email
                        }&su=${encodeURIComponent(subject)}`;
                      window.open(gmailUrl, "_blank");
                    }}
                  >
                    Contact via Email
                  </Button>
                </div>

                {teacher.videoUrl && (
                  <div className="aspect-video relative overflow-hidden rounded-lg">
                    <video
                      src={teacher.videoUrl}
                      className="w-full h-full"
                      controls
                      preload="metadata"
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="certificates" className="mt-0">
            <div className="space-y-4">
              <h2 className="text-xl font-bold">My Certificates</h2>
              {teacher.certificates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {teacher.certificates.map((cert, index) => (
                    <div
                      key={index}
                      className="border rounded-lg overflow-hidden"
                    >
                      <div className="aspect-video relative">
                        <img
                          src={cert}
                          alt={`Certificate ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-medium">Certificate {index + 1}</h3>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No certificates available</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="expertise" className="mt-0">
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Areas of Expertise</h2>
              <div className="flex flex-wrap gap-2">
                {teacher.expertises.map((expertise, index) => (
                  <Badge
                    key={index}
                    className="bg-blue-100 text-blue-800 px-3 py-1 text-sm"
                  >
                    {formatExpertise(expertise)}
                  </Badge>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Course list with search */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Courses</h2>
            <div className="relative w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="Search courses..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // Reset to first page on search
                }}
              />
            </div>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="space-y-4">
              {paginatedCourses.map((course) => (
                <div
                  key={course.courseId}
                  className="border rounded-lg hover:shadow-md transition-shadow cursor-pointer flex flex-col md:flex-row"
                  onClick={() => handleCourseClick(course)}
                >
                  <div className="relative w-full md:w-48 h-40">
                    <img
                      src={course.introUrl || "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"}
                      alt={course.title}
                      className="w-full h-full object-cover rounded-t-lg md:rounded-tr-none md:rounded-l-lg"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                        <h3 className="font-bold text-lg">{course.title}</h3>
                        <div className="font-bold text-red-500 whitespace-nowrap">
                          {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          }).format(course.price)}
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                        {course.description}
                      </p>

                      {/* Course statistics */}
                      <div className="flex items-center mt-2 text-sm gap-4">
                        <div className="flex items-center text-amber-600">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 mr-1"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          {course.avgRating > 0
                            ? course.avgRating.toFixed(1)
                            : "No ratings"}
                        </div>
                        <div className="flex items-center text-blue-600">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 mr-1"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                          </svg>
                          {course.numberOfBookings}{" "}
                          {course.numberOfBookings === 1
                            ? "student"
                            : "students"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">
                          {course.durationWeeks} {course.durationWeeks > 1 ? "weeks" : "week"} x {course.schedules.length} {course.schedules.length > 1 ? "sessions" : "session"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-6 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Button>
                    )
                  )}

                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500">
              {courses.length > 0
                ? "No courses match your search"
                : "No courses available"}
            </p>
          )}
        </div>

        {/* Feedback Section */}
        <FeedbackSection teacherId={teacher.teacherId} />
      </div>

      {/* Course details modal */}
      {selectedCourse && (
        <CourseDetails
          selectedCourse={selectedCourse}
          open={!!selectedCourse}
          onClose={handleCloseModal}
          teacherName={teacher.name}
        />
      )}
    </div>
  );
}
