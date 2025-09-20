/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

export interface CourseColor {
  bg: string;
  border: string;
  text: string;
}

export interface ISchedule {
  scheduleId: string;
  courseTitle: string;
  startTime: Date;
  endTime: Date;
  teacherName: string;
  learnerName: null | string;
}

export interface ScheduleProps {
  events: ISchedule[];
  courseColors?: Record<string, CourseColor>;
  initialDate?: Date;
  timeSlotHeight?: number;
  minEventHeight?: number;
  title?: string;
  showLearnerName?: boolean;
  customFields?: string[];
}

interface TimeSlot {
  hour: number;
  label: string;
}

interface EventWithDisplay extends ISchedule {
  startHour: number;
  endHour: number;
  formattedStartTime: string;
  formattedEndTime: string;
  duration: number;
  colorSet: CourseColor;
  [key: string]: any; // Add an index signature to allow arbitrary string keys
}

// Default color palette
const defaultCourseColors: Record<string, CourseColor> = {
  default: {
    bg: "bg-gray-100",
    border: "border-l-gray-500",
    text: "text-gray-800",
  },
};

function Schedule({
  events,
  courseColors = defaultCourseColors,
  initialDate = new Date(),
  timeSlotHeight = 48,
  minEventHeight = 6,
  title = "Schedule",
  showLearnerName = false,
  customFields = [],
}: ScheduleProps) {
  const [currentDate, setCurrentDate] = useState<Date>(initialDate);
  const [hoveredEvent, setHoveredEvent] = useState<EventWithDisplay | null>(
    null
  );
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  const weekDates: Date[] = useMemo(() => {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start);
      day.setDate(day.getDate() + i);
      return day;
    });
  }, [currentDate]);

  // Updated to only show hours from 6AM to midnight
  const timeSlotLabels: TimeSlot[] = useMemo(() => {
    return Array.from({ length: 18 }, (_, index) => {
      const hour = index + 6; // Start from 6AM (6) to 11PM (23)
      return {
        hour,
        label: `${hour === 0 || hour === 12 ? 12 : hour % 12}${
          hour >= 12 ? "PM" : "AM"
        }`,
      };
    });
  }, []);

  const formatTime = (date: Date): string => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
    return minutes === 0
      ? `${formattedHours}${ampm}`
      : `${formattedHours}:${minutes.toString().padStart(2, "0")}${ampm}`;
  };

  const eventsByDayAndTime: (EventWithDisplay | null)[][] = useMemo(() => {
    const eventGrid: (EventWithDisplay | null)[][] = Array(7)
      .fill(null)
      .map(() => Array(timeSlotLabels.length).fill(null));

    events.forEach((event) => {
      const startDate = new Date(event.startTime);
      const endDate = new Date(event.endTime);
      const dayIndex = weekDates.findIndex((date) =>
        isSameDay(date, startDate)
      );

      if (dayIndex !== -1) {
        const eventStartHour = startDate.getHours();
        // Skip events that start before 6AM
        if (eventStartHour < 6) return;

        // Adjust time index to account for our 6AM start
        const timeIndex = timeSlotLabels.findIndex(
          (slot) => slot.hour === eventStartHour
        );

        if (timeIndex !== -1) {
          const durationHours =
            (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
          const colorSet =
            courseColors[event.courseTitle] || defaultCourseColors["default"]; // Ensure fallback to default

          eventGrid[dayIndex][timeIndex] = {
            scheduleId: event.scheduleId,
            courseTitle: event.courseTitle,
            startTime: event.startTime,
            endTime: event.endTime,
            startHour: eventStartHour,
            endHour: endDate.getHours() + endDate.getMinutes() / 60,
            formattedStartTime: formatTime(startDate),
            formattedEndTime: formatTime(endDate),
            duration: durationHours,
            colorSet,
            learnerName: event.learnerName,
            teacherName: event.teacherName,
          };
        }
      }
    });

    return eventGrid;
  }, [events, weekDates, timeSlotLabels, courseColors]);

  const goToPreviousWeek = (): void => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() - 7);
      return newDate;
    });
  };

  const goToNextWeek = (): void => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + 7);
      return newDate;
    });
  };

  const goToToday = (): void => {
    setCurrentDate(new Date());
  };

  const formatWeekRange = (): string => {
    const startDate = weekDates[0].toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
    });
    const endDate = weekDates[6].toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    return `${startDate} - ${endDate}`;
  };

  const handleMouseEnter = (event: EventWithDisplay, e: React.MouseEvent) => {
    setHoveredEvent(event);
    setTooltipPosition({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleMouseLeave = () => {
    setHoveredEvent(null);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (hoveredEvent) {
      setTooltipPosition({
        x: e.clientX,
        y: e.clientY,
      });
    }
  };

  // Add function to check if a date is today
  const isToday = (date: Date): boolean => {
    const today = new Date();
    return isSameDay(date, today);
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gray-500" />
            <h1 className="text-xl font-medium">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousWeek}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={goToNextWeek}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm hover:bg-gray-100 rounded"
            >
              Today
            </button>
            <span className="text-sm text-gray-600">{formatWeekRange()}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border-b border-r p-2 w-16 text-xs text-gray-500"></th>
              {weekDates.map((date, index) => (
                <th
                  key={index}
                  className={`border-b border-r p-2 text-center ${
                    isToday(date) ? "bg-blue-50" : ""
                  }`}
                >
                  <div className="text-xs text-gray-500 uppercase">
                    {date.toLocaleDateString("en-US", { weekday: "short" })}
                  </div>
                  <div
                    className={`text-lg ${
                      isToday(date) ? "font-semibold text-blue-600" : ""
                    }`}
                  >
                    {date.getDate()}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlotLabels.map((slot, timeIndex) => (
              <tr key={timeIndex} className={`h-${timeSlotHeight / 4}`}>
                <td className="border-b border-r p-1 text-right pr-2 text-xs text-gray-500 align-top">
                  {slot.label}
                </td>
                {weekDates.map((date, dayIndex) => {
                  const event = eventsByDayAndTime[dayIndex][timeIndex];
                  return (
                    <td
                      key={dayIndex}
                      className={`border-b border-r relative p-0 ${
                        isToday(date) ? "bg-blue-50" : ""
                      }`}
                    >
                      {event && (
                        <div
                          className={`absolute inset-0 ${event.colorSet.bg} border-l-4 ${event.colorSet.border} p-1 overflow-hidden cursor-pointer transition-all duration-150 hover:brightness-95`}
                          style={{
                            height: `${
                              Math.min(minEventHeight, event.duration) *
                              timeSlotHeight
                            }px`,
                          }}
                          onMouseEnter={(e) => handleMouseEnter(event, e)}
                          onMouseLeave={handleMouseLeave}
                          onMouseMove={handleMouseMove}
                        >
                          <div
                            className={`text-xs font-medium ${event.colorSet.text} truncate`}
                          >
                            {event.courseTitle}
                          </div>
                          <div
                            className={`text-xs ${event.colorSet.text} opacity-80 truncate`}
                          >
                            {event.formattedStartTime} -{" "}
                            {event.formattedEndTime}
                          </div>
                          {showLearnerName && event.learnerName && (
                            <div
                              className={`text-xs ${event.colorSet.text} opacity-80 truncate`}
                            >
                              Learner: {event.learnerName}
                            </div>
                          )}
                          {customFields.map(
                            (field) =>
                              event[field] && (
                                <div
                                  key={field}
                                  className={`text-xs ${event.colorSet.text} opacity-80 truncate`}
                                >
                                  {field}: {event[field]}
                                </div>
                              )
                          )}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tooltip for detailed event information */}
      {hoveredEvent && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-3 max-w-xs"
          style={{
            left: `${tooltipPosition.x + 10}px`,
            top: `${tooltipPosition.y + 10}px`,
          }}
        >
          <div className="font-medium text-sm mb-1">
            {hoveredEvent.courseTitle}
          </div>
          <div className="text-xs text-gray-600 mb-2">
            {new Date(hoveredEvent.startTime).toLocaleDateString()} •{" "}
            {hoveredEvent.formattedStartTime} - {hoveredEvent.formattedEndTime}
          </div>

          <div className="space-y-1 text-xs">
            {hoveredEvent.courseTitle && (
              <div className="flex justify-between">
                <span className="text-gray-500">Cousres Title:</span>
                <span>{hoveredEvent.courseTitle}</span>
              </div>
            )}
            {hoveredEvent.teacherName && (
              <div className="flex justify-between">
                <span className="text-gray-500">Teacher:</span>
                <span>{hoveredEvent.teacherName}</span>
              </div>
            )}
            {hoveredEvent.learnerName && (
              <div className="flex justify-between">
                <span className="text-gray-500">Learner:</span>
                <span>{hoveredEvent.learnerName}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

export default Schedule;
