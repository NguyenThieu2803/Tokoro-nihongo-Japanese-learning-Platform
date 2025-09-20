import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../components/ui/tooltip";
import { Calendar, Clock, Info } from "lucide-react";
import { createQRToRequestPayment } from "../../../apis/payment";
import { useState } from "react";
import { showWarningToast } from "../../../utils/toast";

// API response interface
interface Schedule {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

// Add Feedback interface
interface Feedback {
  feedbackId: string;
  rating: number;
  comment: string;
  studentName: string;
  courseTitle: string;
  createdAt: string;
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

interface CourseDetailsProps {
  selectedCourse: Course;
  open: boolean;
  onClose: () => void;
  teacherName: string;
}

export const CourseDetails: React.FC<CourseDetailsProps> = ({
  selectedCourse,
  open,
  onClose,
  teacherName,
}) => {
  const [isEnrolling, setisEnrolling] = useState(false);
  if (!selectedCourse) return null;

  // Parse benefits from string to array
  const benefitsList = selectedCourse.benefits
    ? selectedCourse.benefits
        .split("\n")
        .filter((benefit) => benefit.trim() !== "")
    : [];

  // Helper function to format time (HH:MM:SS -> HH:MM)
  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":");
    return `${hours}:${minutes}`;
  };

  // Helper function to get a nicely formatted day from API format
  const formatDayOfWeek = (day: string) => {
    return day.charAt(0) + day.slice(1).toLowerCase();
  };

  // Helper function to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  // Render star rating
  const renderStarRating = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? "text-yellow-400" : "text-gray-300"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  const handleEnroll = async () => {
    // Check if user is logged in
    const userInfoStr = localStorage.getItem("userInfo");
    if (!userInfoStr) {
      showWarningToast("Please log in to enroll in this course.");
      return;
    }

    setisEnrolling(true);
    try {
      const courseId = selectedCourse.courseId;
      const courseName = selectedCourse.title;
      const response = await createQRToRequestPayment({
        courseId,
        courseName,
      });

      if (response.success) {
        window.location.href = response.result.data.checkoutUrl;
      } else {
        showWarningToast(response.message);
      }
    } catch (error) {
      console.error("Error during enrollment:", error);
      showWarningToast("An error occurred. Please try again later.");
    } finally {
      setisEnrolling(false);
    }
  };

  const renderSampleWeekSchedule = () => {
    const daysOfWeek = [
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
      "SUNDAY",
    ];

    return (
      <div className="mt-6">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="h-5 w-5 text-indigo-600" />
          <h4 className="text-lg font-medium text-gray-800">Weekly Schedule</h4>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-4 border-t border-l rounded-lg overflow-hidden shadow-sm">
          {daysOfWeek.map((day, index) => (
            <div
              key={index}
              className="text-center font-medium p-2 border-b border-r bg-indigo-50 text-indigo-800"
            >
              {formatDayOfWeek(day)}
            </div>
          ))}
          {daysOfWeek.map((day, dayIndex) => {
            const schedules = selectedCourse.schedules.filter(
              (schedule) => schedule.dayOfWeek === day
            );
            return (
              <div
                key={dayIndex}
                className="p-2 border-b border-r flex flex-col gap-1 min-h-[60px]"
              >
                {schedules.length > 0 ? (
                  schedules.map((schedule, idx) => (
                    <TooltipProvider key={idx}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="bg-emerald-50 border border-emerald-200 rounded-md p-1 flex items-center justify-center cursor-pointer hover:bg-emerald-100 transition-colors">
                            <span className="text-xs text-emerald-800 font-medium truncate">
                              {formatTime(schedule.startTime)} -{" "}
                              {formatTime(schedule.endTime)}
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent
                          side="top"
                          className="bg-white border border-gray-200 shadow-lg p-2 rounded-lg"
                        >
                          <div className="p-1">
                            <div className="font-medium text-gray-800">
                              {formatDayOfWeek(day)}
                            </div>
                            <div className="text-sm flex items-center text-gray-600 mt-1">
                              <Clock className="h-3 w-3 mr-1" />
                              <span>
                                {formatTime(schedule.startTime)} -{" "}
                                {formatTime(schedule.endTime)}
                              </span>
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ))
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-gray-400">
                    -
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col bg-white rounded-xl shadow-xl border-0">
        <DialogHeader className="border-b pb-4">
          <DialogTitle className="text-2xl font-bold text-gray-800">
            {selectedCourse.title}
          </DialogTitle>
          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <span className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {selectedCourse.durationWeeks}{" "}
              {selectedCourse.durationWeeks > 1 ? "weeks" : "week"} duration
            </span>
            <span className="text-gray-400">•</span>
            <span>
              Taught by{" "}
              <span className="font-medium text-indigo-600">{teacherName}</span>
            </span>
          </div>
          {/* Course Stats */}
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center text-amber-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {selectedCourse.avgRating > 0
                ? selectedCourse.avgRating.toFixed(1)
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
              {selectedCourse.numberOfBookings}{" "}
              {selectedCourse.numberOfBookings === 1 ? "student" : "students"}{" "}
              enrolled
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 overflow-y-auto py-4 px-1 custom-scrollbar">
          {/* Description Section */}
          <div className="px-1 pb-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="h-5 w-5 text-indigo-600" />
              <h4 className="text-lg font-medium text-gray-800">
                Course Description
              </h4>
            </div>
            <p className="text-gray-700 whitespace-pre-line text-sm leading-relaxed pl-7">
              {selectedCourse.description}
            </p>
          </div>

          {/* Price */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4">
            <div>
              <span className="text-sm text-gray-600">Course Fee</span>
              <p className="text-xl font-bold text-indigo-800">
                {new Intl.NumberFormat("vi-VN", {
                  style: "currency",
                  currency: "VND",
                }).format(selectedCourse.price)}
              </p>
            </div>
          </div>

          {/* Benefits Section */}
          {benefitsList.length > 0 && (
            <div className="px-1 border-t pt-5">
              <div className="flex items-center gap-2 mb-3">
                <svg
                  className="h-5 w-5 text-indigo-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9 12L11 14L15 10M12 3L4 10V20H20V10L12 3Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h4 className="text-lg font-medium text-gray-800">
                  What You'll Learn
                </h4>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 pl-7">
                {benefitsList.map((benefit, index) => (
                  <li
                    key={index}
                    className="text-sm text-gray-700 flex items-start gap-2"
                  >
                    <svg
                      className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M5 13L9 17L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Schedule Section */}
          {selectedCourse.schedules && selectedCourse.schedules.length > 0 && (
            <div className="border-t pt-5">{renderSampleWeekSchedule()}</div>
          )}

          {/* Feedback Section */}
          <div className="border-t pt-5">
            <div className="flex items-center gap-2 mb-3">
              <svg
                className="h-5 w-5 text-indigo-600"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7 8H17M7 12H11M3 20H21V4H3V20Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h4 className="text-lg font-medium text-gray-800">
                Student Feedback
              </h4>
            </div>

            {selectedCourse.feedbacks && selectedCourse.feedbacks.length > 0 ? (
              <div className="space-y-4">
                {selectedCourse.feedbacks.map((feedback) => (
                  <div
                    key={feedback.feedbackId}
                    className="border rounded-lg p-4 bg-gray-50"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium">
                          {feedback.studentName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">
                            {feedback.studentName === "null null"
                              ? "Anonymous"
                              : feedback.studentName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDate(feedback.createdAt)}
                          </div>
                        </div>
                      </div>
                      <div>{renderStarRating(feedback.rating)}</div>
                    </div>
                    <p className="text-gray-700 text-sm">{feedback.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <svg
                  className="h-12 w-12 text-gray-400 mx-auto mb-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8 12H8.01M12 12H12.01M16 12H16.01M21 12C21 16.4183 16.9706 20 12 20C10.4607 20 9.01172 19.6565 7.74467 19.0511L3 20L4.39499 16.28C3.51156 15.0423 3 13.5743 3 12C3 7.58172 7.02944 4 12 4C16.9706 4 21 7.58172 21 12Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="text-gray-500">No feedback yet for this course</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t mt-4">
          <Button
            onClick={onClose}
            variant="outline"
            className="mr-2 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Close
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 transition-colors"
            onClick={handleEnroll}
            disabled={isEnrolling}
          >
            {isEnrolling ? (
              <span className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Waiting...
              </span>
            ) : (
              "Enroll Now"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
