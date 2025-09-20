import type React from "react";
import { format } from "date-fns";

interface PackageListProps {
  packages: Package[];
  isLoading: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export interface TimeSlot {
  day: string;
  time: string;
}

export interface Schedule {
  dayOfWeek?: string; // Added for new API format
  startTime: string;
  endTime: string;
}

export interface Package {
  courseId?: string;
  title: string;
  description?: string; // Added for new API format
  benefits: string[];
  price: number;
  startDate: Date;
  endDate: Date;
  durationWeeks: number;
  schedules: Schedule[];
  imageFile?: string | null;
  introUrl?: string | null;
}

export interface ApiPackage {
  courseId?: string;
  title: string;
  description?: string; // Added for new API format
  benefits: string;
  price: number;
  startDate: string;
  endDate: string;
  durationWeeks: number;
  schedules: Schedule[];
  imageFile: string | null; // Added imageFile
  introUrl?: string | null;
}

const PackageList: React.FC<PackageListProps> = ({
  packages,
  isLoading,
  onEdit,
  onDelete,
}) => {

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getDayOfWeekInVietnamese = (day: number): string => {
    const days = [
      "Chủ nhật",
      "Thứ 2",
      "Thứ 3",
      "Thứ 4",
      "Thứ 5",
      "Thứ 6",
      "Thứ 7",
    ];
    return days[day];
  };

  const formatSchedules = (schedules: Schedule[]) => {
    const scheduleMap: Record<string, Set<string>> = {};
    if (!schedules || !Array.isArray(schedules) || schedules.length === 0) {
      return {};
    }

    schedules.forEach((schedule) => {
      // Skip if missing data
      if (!schedule || !schedule.startTime || !schedule.endTime) return;

      try {
        // Extract time parts from the ISO string or time string
        let startParts: number[], endParts: number[];

        if (schedule.startTime.includes("T")) {
          // Handle ISO format like "2023-05-01T09:00:00.000+0700"
          const startTimeStr = schedule.startTime.split("T")[1];
          const endTimeStr = schedule.endTime.split("T")[1];
          startParts = startTimeStr.split(":").map((p) => parseInt(p));
          endParts = endTimeStr.split(":").map((p) => parseInt(p));
        } else {
          // Handle time format like "09:00:00"
          startParts = schedule.startTime.split(":").map(Number);
          endParts = schedule.endTime.split(":").map(Number);
        }

        // Create date objects with UTC+7 timezone
        const startDate = new Date();
        startDate.setHours(startParts[0], startParts[1], 0, 0);

        const endDate = new Date();
        endDate.setHours(endParts[0], endParts[1], 0, 0);

        // Use dayOfWeek from API
        const day = schedule.dayOfWeek
          ? getDayOfWeekInVietnamese(
            getDayNumberFromDayOfWeek(schedule.dayOfWeek)
          )
          : "Unknown";

        // Format with 24-hour clock for clarity
        const timeRange = `${format(startDate, "HH:mm")} → ${format(
          endDate,
          "HH:mm"
        )}`;

        if (!scheduleMap[day]) scheduleMap[day] = new Set();
        scheduleMap[day].add(timeRange);
      } catch (error) {
        console.error("Error parsing schedule:", error, schedule);
      }
    });

    // Convert Sets back to arrays for rendering
    const result: Record<string, string[]> = {};
    Object.keys(scheduleMap).forEach((day) => {
      result[day] = Array.from(scheduleMap[day]);
    });
    return result;
  };

  // Helper function to convert dayOfWeek string to number
  const getDayNumberFromDayOfWeek = (dayOfWeek: string): number => {
    const days: Record<string, number> = {
      SUNDAY: 0,
      MONDAY: 1,
      TUESDAY: 2,
      WEDNESDAY: 3,
      THURSDAY: 4,
      FRIDAY: 5,
      SATURDAY: 6,
    };
    return days[dayOfWeek] || 0;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse flex space-x-2">
          <div className="h-5 w-5 bg-blue-400 rounded-full"></div>
          <div className="h-5 w-5 bg-blue-400 rounded-full"></div>
          <div className="h-5 w-5 bg-blue-400 rounded-full"></div>
          <span className="ml-2 text-gray-600">Loading courses...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {packages.map((pkg) => {
        const scheduleMap = formatSchedules(pkg.schedules);
        return (
          <div
            key={pkg.courseId}
            className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 flex flex-col h-full transition-all duration-300 hover:shadow-lg hover:translate-y-[-2px]"
          >
            {/* Image Section with Consistent Height */}
            <div className="relative h-44 overflow-hidden bg-gray-100">
              <img
                src={pkg.introUrl || "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"}
                alt={pkg.title}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg";
                }}
              />
              <div className="absolute top-0 inset-x-0 flex justify-between items-start p-2">
                <div className="bg-blue-600/90 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-medium shadow-sm">
                  {formatPrice(pkg.price)}
                </div>
                <div className="flex gap-1">
                  <button
                    className="h-8 w-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:bg-blue-50 transition-colors"
                    onClick={() => onEdit(pkg.courseId as string)}
                    aria-label={`Edit ${pkg.title}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-blue-600"
                    >
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                  <button
                    className="h-8 w-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:bg-red-50 transition-colors"
                    onClick={() => onDelete(pkg.courseId as string)}
                    aria-label={`Delete ${pkg.title}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-red-600"
                    >
                      <path d="M3 6h18"></path>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Course Details */}
            <div className="p-4 flex-grow flex flex-col">
              <h2 className="text-xl font-semibold mb-1 text-gray-800 line-clamp-2">
                {pkg.title}
              </h2>

              {pkg.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {pkg.description}
                </p>
              )}

              {/* Duration Badge */}
              <div className="mt-1 mb-3">
                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-md">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {pkg.durationWeeks} {pkg.durationWeeks === 1 ? "week" : "weeks"}
                </span>
              </div>

              {/* Content Sections */}
              <div className="space-y-3 flex-grow">
                {/* Benefits Section */}
                {pkg.benefits.length > 0 && (
                  <div className="bg-gray-50 rounded-md p-2.5">
                    <h3 className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-1.5">
                      Benefits
                    </h3>
                    <ul className="space-y-1 max-h-24 overflow-y-auto pr-1">
                      {pkg.benefits.slice(0, 3).map((benefit, index) => (
                        <li key={index} className="flex items-start gap-1.5">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-green-500 mt-1 flex-shrink-0"
                          >
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                          <span className="text-xs text-gray-700 line-clamp-1">{benefit}</span>
                        </li>
                      ))}
                      {pkg.benefits.length > 3 && (
                        <li className="text-xs text-blue-600 pl-4">
                          +{pkg.benefits.length - 3} more benefits
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {/* Schedule Section - Only if we have schedule data */}
                {Object.keys(scheduleMap).length > 0 && (
                  <div>
                    <h3 className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-2">
                      Schedule
                    </h3>
                    <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                      {Object.entries(scheduleMap).map(([day, times]) => (
                        <div key={day} className="text-xs">
                          <span className="inline-block px-2 py-1 bg-gray-100 rounded-md mb-1 text-gray-700 font-medium">
                            {day}
                          </span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {times.map((time, index) => (
                              <span
                                key={index}
                                className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-100 text-xs"
                              >
                                {time}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PackageList;
