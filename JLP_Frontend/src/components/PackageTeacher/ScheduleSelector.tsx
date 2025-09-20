import type React from "react";
import { useState, useEffect } from "react";
import { TimeSlot } from "./PackageList";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface ScheduleSelectorProps {
  selectedTimes: TimeSlot[];
  setSelectedTimes: React.Dispatch<React.SetStateAction<TimeSlot[]>>;
  onConfirm: (selectedTimes: TimeSlot[]) => void;
  onCancel: () => void;
  open: boolean; // New prop to control dialog open state
  onOpenChange: (open: boolean) => void; // New prop to handle open state changes
}

const ScheduleSelector: React.FC<ScheduleSelectorProps> = ({
  selectedTimes,
  setSelectedTimes,
  onConfirm,
  onCancel,
  open,
  onOpenChange,
}) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStartTime, setDragStartTime] = useState<TimeSlot | null>(null);
  const [activeTimeView, setActiveTimeView] = useState<
    "morning" | "afternoon" | "evening"
  >("morning");
  const [mergedSelectedTimesDisplay, setMergedSelectedTimesDisplay] = useState<
    Record<string, string[]>
  >({});

  const daysOfWeek = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const timeSlots = Array.from({ length: 48 }, (_, index) => {
    const hours = Math.floor(index / 2);
    const minutes = index % 2 === 0 ? "00" : "30";
    return `${hours.toString().padStart(2, "0")}:${minutes}`;
  });

  const getFilteredTimeSlots = () => {
    if (activeTimeView === "morning") {
      return timeSlots.filter((time) => time >= "06:00" && time <= "11:30");
    } else if (activeTimeView === "afternoon") {
      return timeSlots.filter((time) => time >= "12:00" && time <= "17:30");
    } else {
      return timeSlots.filter((time) => time >= "18:00" && time <= "23:30");
    }
  };

  const areConsecutiveTimes = (time1: string, time2: string): boolean => {
    const [hour1, minute1] = time1.split(":").map(Number);
    const [hour2, minute2] = time2.split(":").map(Number);
    const date1 = new Date();
    date1.setHours(hour1, minute1, 0, 0);
    const date2 = new Date();
    date2.setHours(hour2, minute2, 0, 0);
    return date2.getTime() - date1.getTime() === 30 * 60 * 1000; // 30 minutes in milliseconds
  };

  const mergeTimeSlots = (times: string[]): string[] => {
    if (!times || times.length === 0) {
      return [];
    }
    const sortedTimes = [...times].sort();
    const mergedRanges: string[] = [];
    let start = sortedTimes[0];
    let end = sortedTimes[0];

    for (let i = 1; i < sortedTimes.length; i++) {
      if (areConsecutiveTimes(end, sortedTimes[i])) {
        end = sortedTimes[i];
      } else {
        // Calculate the actual end time (30 minutes after the last time slot in the range)
        const formattedRange = formatTimeRange(start, end);
        mergedRanges.push(formattedRange);
        start = sortedTimes[i];
        end = sortedTimes[i];
      }
    }
    // Calculate the actual end time for the last range
    const formattedRange = formatTimeRange(start, end);
    mergedRanges.push(formattedRange);
    return mergedRanges;
  };

  // New function to properly format time ranges
  const formatTimeRange = (start: string, end: string): string => {
    // For a single time slot
    if (start === end) {
      const [hours, minutes] = start.split(":").map(Number);
      const endTime = new Date();
      endTime.setHours(hours, minutes + 30, 0, 0);
      const formattedEndTime = `${endTime
        .getHours()
        .toString()
        .padStart(2, "0")}:${endTime.getMinutes().toString().padStart(2, "0")}`;
      return `${start}-${formattedEndTime}`;
    }

    // For a range of consecutive time slots
    const [endHours, endMinutes] = end.split(":").map(Number);
    const endTime = new Date();
    endTime.setHours(endHours, endMinutes + 30, 0, 0);
    const formattedEndTime = `${endTime
      .getHours()
      .toString()
      .padStart(2, "0")}:${endTime.getMinutes().toString().padStart(2, "0")}`;
    return `${start}-${formattedEndTime}`;
  };

  useEffect(() => {
    const mergedTimesByDay: Record<string, string[]> = {};
    const timesByDay: Record<string, string[]> = {};

    selectedTimes.forEach((item) => {
      if (!timesByDay[item.day]) {
        timesByDay[item.day] = [];
      }
      timesByDay[item.day].push(item.time);
    });

    for (const day in timesByDay) {
      mergedTimesByDay[day] = mergeTimeSlots(timesByDay[day]);
    }

    setMergedSelectedTimesDisplay(mergedTimesByDay);
  }, [selectedTimes]);

  const handleMouseDown = (day: string, time: string) => {
    setIsDragging(true);
    setDragStartTime({ day, time });
    toggleTimeSlot(day, time);
  };

  const handleMouseEnter = (day: string, time: string) => {
    if (isDragging && dragStartTime && dragStartTime.day === day) {
      toggleTimeSlot(day, time);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragStartTime(null);
  };

  const toggleTimeSlot = (day: string, time: string) => {
    setSelectedTimes((prev) => {
      const exists = prev.some(
        (item) => item.day === day && item.time === time
      );
      if (exists) {
        return prev.filter((item) => !(item.day === day && item.time === time));
      }
      return [...prev, { day, time }];
    });
  };

  const handleClearAll = () => {
    setSelectedTimes([]);
  };

  const handleConfirm = () => {
    onConfirm(selectedTimes);
    onOpenChange(false);
  };

  const handleCancel = () => {
    onCancel();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Choose Schedule</DialogTitle>
        </DialogHeader>

        <div className="mb-4">
          <div className="flex border-b">
            <button
              className={`px-4 py-2 text-sm font-medium ${
                activeTimeView === "morning"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setActiveTimeView("morning")}
            >
              Morning (6:00-12:00)
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${
                activeTimeView === "afternoon"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setActiveTimeView("afternoon")}
            >
              Afternoon (12:00-18:00)
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${
                activeTimeView === "evening"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setActiveTimeView("evening")}
            >
              Night (18:00-24:00)
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[50vh]">
          <div className="grid grid-cols-8 gap-1">
            <div className="col-span-1 sticky left-0 bg-white z-10">
              <div className="h-12 flex items-center justify-center text-sm font-semibold border-b">
                Time
              </div>
              {getFilteredTimeSlots().map((time) => {
                // Calculate and display the time range for each slot
                const [hours, minutes] = time.split(":").map(Number);
                const endTime = new Date();
                endTime.setHours(hours, minutes + 30, 0, 0);
                const formattedEndTime = `${endTime
                  .getHours()
                  .toString()
                  .padStart(2, "0")}:${endTime
                  .getMinutes()
                  .toString()
                  .padStart(2, "0")}`;

                return (
                  <div
                    key={time}
                    className="h-12 flex items-center justify-center text-sm border-b"
                  >
                    <span className="text-xs">
                      {time}-{formattedEndTime}
                    </span>
                  </div>
                );
              })}
            </div>

            {daysOfWeek.map((day) => (
              <div key={day} className="col-span-1">
                <div className="h-12 flex items-center justify-center text-sm font-semibold border-b">
                  {day}
                </div>
                {getFilteredTimeSlots().map((time) => (
                  <div
                    key={`${day}-${time}`}
                    onMouseDown={() => handleMouseDown(day, time)}
                    onMouseEnter={() => handleMouseEnter(day, time)}
                    onMouseUp={handleMouseUp}
                    className={`h-12 flex items-center justify-center border-b cursor-pointer transition-colors ${
                      selectedTimes.some(
                        (item) => item.day === day && item.time === time
                      )
                        ? "bg-blue-500 text-white"
                        : "bg-gray-100 hover:bg-gray-200"
                    }`}
                  >
                    {selectedTimes.some(
                      (item) => item.day === day && item.time === time
                    ) && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t overflow-y-auto max-h-32 pr-2">
          <h3 className="text-md font-semibold mb-2">Selected Time Slots:</h3>
          {Object.entries(mergedSelectedTimesDisplay).map(([day, ranges]) => (
            <div key={day}>
              <span className="font-semibold">{day}:</span>{" "}
              {ranges.length > 0 ? ranges.join(", ") : "No time slots"}
            </div>
          ))}
        </div>

        <DialogFooter className="p-6 pt-4 border-t bg-gray-50">
          <div className="flex justify-between items-center w-full">
            <div className="flex gap-2 w-full">
              <Button 
                variant="destructive" 
                onClick={handleClearAll} 
                className="flex-1 transition-colors hover:bg-red-600"
              >
                Clear All
              </Button>
              <Button 
                variant="outline" 
                onClick={handleCancel} 
                className="flex-1 border-gray-300 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleConfirm} 
                className="flex-1 bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleSelector;
