import React, { useState, useEffect } from "react";
import { addWeeks, getDay, addDays } from "date-fns";
import PackageList, {
  ApiPackage,
  Package,
  Schedule,
  TimeSlot,
} from "../../../components/PackageTeacher/PackageList";
import ScheduleSelector from "../../../components/PackageTeacher/ScheduleSelector";
import { APIResponse } from "../../../apis/api-config";
import PackageForm from "../../../components/PackageTeacher/PackageForm";
import {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} from "../../../apis/teacherPortalApis";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../components/ui/alert-dialog";
import { showErrorToast, showSuccessToast } from "../../../utils/toast";
import NoCoursesPlaceholder from "./NoCoursesPlaceholder"; // Import component mới
import { ToastContainer } from "react-toastify";

const PackagesTeacher: React.FC = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState<boolean>(false);
  const [selectedTimes, setSelectedTimes] = useState<TimeSlot[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [packageToDelete, setPackageToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    benefits: string;
    price: string;
    startDate: string;
    endDate: string; // Keep for compatibility but not used in API
    durationWeeks: string;
    schedule: Record<string, string[]>;
    imageFile: File | null; // Change from string to File to match PackageForm props
    introUrl?: string | null;
  }>({
    title: "",
    description: "",
    benefits: "",
    price: "",
    startDate: "",
    endDate: "", // Keep for compatibility but not used in API
    durationWeeks: "",
    schedule: {},
    imageFile: null,
    introUrl: null,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [trigger, setTrigger] = useState<number>(0);

  // Hàm fetch danh sách khóa học
  const fetchPackages = async () => {
    try {
      setIsLoading(true);
      const data = await getAllCourses();
      if (data.success && Array.isArray(data.result)) {
        const formattedPackages = data.result.map((pkg: ApiPackage) => ({
          courseId: pkg.courseId || "",
          title: pkg.title || "",
          description: pkg.description || "",
          // The API returns benefits as a string, split by newlines
          benefits: pkg.benefits
            ? pkg.benefits.split("\n").filter((b) => b.trim())
            : [],
          price: pkg.price || 0,
          // Calculate start and end date based on schedule if not provided
          startDate:
            calculateStartDateFromSchedules(pkg.schedules) || new Date(),
          endDate:
            calculateEndDateFromSchedules(pkg.schedules, pkg.durationWeeks) ||
            new Date(),
          durationWeeks: pkg.durationWeeks || 0,
          schedules: pkg.schedules || [],
          introUrl: pkg.introUrl || null,
        }));
        setPackages(formattedPackages);
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to calculate a start date from schedules
  const calculateStartDateFromSchedules = (
    schedules: Schedule[] | undefined
  ): Date | null => {
    if (!schedules || !schedules.length) return null;

    // Use today as fallback
    return new Date();
  };

  // Helper function to calculate an end date from schedules and duration
  const calculateEndDateFromSchedules = (
    schedules: Schedule[] | undefined,
    durationWeeks: number
  ): Date | null => {
    const startDate = calculateStartDateFromSchedules(schedules);
    if (!startDate || !durationWeeks) return null;

    return addWeeks(startDate, durationWeeks);
  };

  useEffect(() => {
    fetchPackages();
  }, [trigger]);

  // Hàm xử lý chỉnh sửa khóa học
  const handleEditPackage = async (courseId: string) => {
    try {
      setIsLoading(true);
      const data: APIResponse = await getCourseById(courseId);
      setFormData({
        title: data.result?.title || "",
        description: data.result?.description || "",
        benefits: data.result?.benefits || "",
        price: data.result?.price ? data.result.price.toString() : "0",
        startDate: "", // We'll use the first schedule date
        endDate: "", // Not used in API
        durationWeeks: data.result?.durationWeeks
          ? data.result.durationWeeks.toString()
          : "0",
        schedule: data.result?.schedules
          ? parseJsonSchedule(data.result.schedules)
          : {},
        imageFile: null, // Always null for edit - will be set if user selects new image
        introUrl: data.result?.introUrl || null,
      });
      setSelectedTimes(
        Object.entries(parseJsonSchedule(data.result.schedules)).flatMap(
          ([day, times]) => times.map((time) => ({ day, time }))
        )
      );
      setEditingPackageId(courseId);
      setIsDialogOpen(true);
    } catch (error) {
      console.error("Error fetching course details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Hàm lưu khóa học
  const handleSavePackage = async () => {
    try {
      setIsSaving(true);

      // Validate image file format
      if (!validateImageFile(formData.imageFile)) {
        setIsSaving(false);
        return;
      }

      if (editingPackageId !== null) {
        // Use current date instead of form's startDate
        const startDate = new Date();
        const durationWeeks = Number.parseInt(formData.durationWeeks);
        const apiSchedules = convertToApiScheduleFormat(
          formData.schedule,
          startDate
        );

        // Updated request format without startDate and endDate
        const courseRequest = {
          courseId: editingPackageId,
          title: formData.title,
          description: formData.description,
          benefits: formData.benefits,
          price: Number.parseFloat(formData.price),
          durationWeeks: durationWeeks,
          introUrl: formData.introUrl || "",
          schedules: apiSchedules,
        };

        const formDataToSend = new FormData();
        formDataToSend.append("data", JSON.stringify(courseRequest));

        // Use the imageFile from formData state instead of querying DOM
        if (formData.imageFile) {
          formDataToSend.append("imageFile", formData.imageFile);
        }

        const data: APIResponse = await updateCourse(formDataToSend);
        if (data.success) {
          setTrigger((prev) => prev + 1);
          setIsDialogOpen(false);
          showSuccessToast(data.message || "Updated course successfully");
          setEditingPackageId(null);
        } else {
          showErrorToast(data.message || "Failed to update course");
          setFormErrors({ api: data.message });
          setIsDialogOpen(false);
          setEditingPackageId(null);
        }
      } else {
        const isValid = await handleAddPackage(); // Get validation result
        if (!isValid) {
          setIsSaving(false); // Reset loading state if validation fails
          return;
        }
      }
    } catch (error) {
      console.error("Error updating course:", error);
      setIsDialogOpen(false);
      setEditingPackageId(null);
      showErrorToast("An error occurred while updating the course");
      setFormErrors({ api: "Đã xảy ra lỗi khi cập nhật khóa học" });
    } finally {
      setIsSaving(false);
    }
  };

  // Hàm thêm khóa học mới
  const handleAddPackage = async () => {
    const errors: Record<string, string> = {};
    if (!formData.title.trim()) errors.title = "Please enter a title";
    if (!formData.description.trim())
      errors.description = "Please enter a description"; // Added validation
    if (!formData.benefits.trim()) errors.benefits = "Please enter benefits";
    if (!formData.price.trim()) errors.price = "Please enter a price";
    // Removed startDate validation
    if (!formData.durationWeeks)
      errors.durationWeeks = "Please enter duration in weeks";
    if (Object.keys(formData.schedule).length === 0)
      errors.schedule = "Please select a schedule";

    // Validate image file
    if (formData.imageFile && !validateImageFile(formData.imageFile)) {
      return;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    // Use current date instead of startDate from form
    const startDate = new Date();
    const durationWeeks = Number.parseInt(formData.durationWeeks);

    // Only validate duration, not startDate
    if (durationWeeks <= 0 || durationWeeks > 25) {
      setFormErrors((prev) => ({
        ...prev,
        durationWeeks: "Duration must be greater than 0 and less than or equal 25 weeks",
      }));
      return false;
    }

    const apiSchedules = convertToApiScheduleFormat(
      formData.schedule,
      startDate
    );

    // Updated request format without startDate and endDate
    const courseRequest = {
      title: formData.title,
      description: formData.description,
      benefits: formData.benefits,
      price: Number.parseFloat(formData.price),
      durationWeeks: durationWeeks,
      introUrl: formData.introUrl || "",
      schedules: apiSchedules,
    };

    const formDataToSend = new FormData();
    formDataToSend.append("data", JSON.stringify(courseRequest));

    // Use the imageFile from formData state instead of querying DOM
    if (formData.imageFile) {
      formDataToSend.append("imageFile", formData.imageFile);
    }

    try {
      setIsSaving(true);
      const data: APIResponse = await createCourse(formDataToSend);
      if (data.success) {
        setTrigger((prev) => prev + 1);
        setIsDialogOpen(false);
        showSuccessToast(data.message || "Created course successfully");
      } else {
        showErrorToast(data.message || "Failed to create course");
        setFormErrors({ api: data.message });
      }
    } catch (error) {
      console.error("Error creating course:", error);
      showErrorToast("An error occurred while creating the course");
      setFormErrors({ api: "Đã xảy ra lỗi khi tạo khóa học" });
    } finally {
      setIsSaving(false);
    }
    return true;
  };

  // Hàm xử lý xóa khóa học
  const handleDeletePackage = (id: string) => {
    setPackageToDelete(id);
    setDeleteDialogOpen(true);
  };

  // Improve image file validation function to check both MIME type and extension
  const validateImageFile = (file: File | null): boolean => {
    if (!file) return true; // No file is valid (not required)

    // Check MIME type
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];

    // Check file extension
    const fileName = file.name.toLowerCase();
    const validExtensions = [".png", ".jpg", ".jpeg"];
    const hasValidExtension = validExtensions.some((ext) =>
      fileName.endsWith(ext)
    );

    if (!allowedTypes.includes(file.type) || !hasValidExtension) {
      setFormErrors((prev) => ({
        ...prev,
        imageFile: "Only PNG, JPG, JPEG files are allowed",
      }));
      showErrorToast("Only PNG, JPG, JPEG files are allowed");
      return false;
    }

    return true;
  };

  const confirmDeletePackage = async () => {
    if (!packageToDelete) return;

    try {
      setIsDeleting(true);
      const data = await deleteCourse(packageToDelete);
      if (data.success) {
        showSuccessToast(data.message || "Deleted course successfully");
        setTrigger((prev) => prev + 1);
        setDeleteDialogOpen(false);
        setPackageToDelete(null);
      } else {
        showErrorToast(data.message || "Failed to delete course");
      }
    } catch (error: unknown) {
      // console.error("Error deleting course:", error);
      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        error.response &&
        typeof error.response === "object" &&
        "data" in error.response
      ) {
        const responseData = error.response.data as { message?: string };
        showErrorToast(
          responseData.message || "An error occurred while deleting the course"
        );
      } else {
        showErrorToast("An error occurred while deleting the course");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  // Hàm hỗ trợ (giữ nguyên từ code của bạn)
  const parseJsonSchedule = (
    schedules: Schedule[]
  ): Record<string, string[]> => {
    const result: Record<string, string[]> = {};
    if (!schedules || !Array.isArray(schedules)) {
      return result;
    }

    schedules.forEach((schedule) => {
      if (!schedule.startTime || !schedule.endTime) return;

      try {
        // Parse time based on format
        let startHour: number,
          startMinute: number,
          endHour: number,
          endMinute: number;

        if (schedule.startTime.includes("T")) {
          // Handle ISO format
          const startTimePart = schedule.startTime.split("T")[1];
          const endTimePart = schedule.endTime.split("T")[1];
          [startHour, startMinute] = startTimePart.split(":").map(Number);
          [endHour, endMinute] = endTimePart.split(":").map(Number);
        } else {
          // Handle time-only format
          [startHour, startMinute] = schedule.startTime.split(":").map(Number);
          [endHour, endMinute] = schedule.endTime.split(":").map(Number);
        }

        const startTimeStr = `${String(startHour).padStart(2, "0")}:${String(
          startMinute
        ).padStart(2, "0")}`;
        const endTimeStr = `${String(endHour).padStart(2, "0")}:${String(
          endMinute
        ).padStart(2, "0")}`;

        // Use the dayOfWeek directly from API
        const dayOfWeek = schedule.dayOfWeek || "MONDAY";
        const dayIndex = getDayNumberFromDayOfWeekEnum(dayOfWeek);
        const day = getDayOfWeekInVietnamese(dayIndex);

        // Generate 30-minute time slots between start and end
        const slots = generateTimeSlots(startTimeStr, endTimeStr);

        if (!result[day]) result[day] = [];
        result[day] = [...new Set([...(result[day] || []), ...slots])];
      } catch (error) {
        console.error("Error parsing schedule:", error);
      }
    });
    return result;
  };

  const getDayOfWeekInVietnamese = (day: number): string => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return days[day];
  };

  const getDayNumberFromVietnamese = (dayName: string): number => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return days.indexOf(dayName);
  };

  const generateTimeSlots = (startTime: string, endTime: string): string[] => {
    const result: string[] = [];
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);
    let currentHour = startHour;
    let currentMinute = startMinute;

    while (
      currentHour < endHour ||
      (currentHour === endHour && currentMinute < endMinute)
    ) {
      result.push(
        `${currentHour.toString().padStart(2, "0")}:${currentMinute
          .toString()
          .padStart(2, "0")}`
      );
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentHour += 1;
        currentMinute = 0;
      }
    }
    return result;
  };

  const areConsecutiveTimes = (time1: string, time2: string): boolean => {
    const [hour1, minute1] = time1.split(":").map(Number);
    const [hour2, minute2] = time2.split(":").map(Number);
    const date1 = new Date();
    date1.setHours(hour1, minute1, 0, 0);
    const date2 = new Date();
    date2.setHours(hour2, minute2, 0, 0);
    return date2.getTime() - date1.getTime() === 30 * 60 * 1000;
  };

  const convertToApiScheduleFormat = (
    selectedTimes: Record<string, string[]>,
    startDate: Date
  ): { dayOfWeek: string; startTime: string; endTime: string }[] => {
    const schedules: {
      dayOfWeek: string;
      startTime: string;
      endTime: string;
    }[] = [];

    Object.entries(selectedTimes).forEach(([day, times]) => {
      const dayNumber = getDayNumberFromVietnamese(day);
      if (dayNumber === -1) return;
      const dayOfWeekEnum = getDayOfWeekEnum(dayNumber);

      const sortedTimes = [...times].sort();
      const mergedRanges: { start: string; end: string }[] = [];

      if (sortedTimes.length > 0) {
        // Merge consecutive time slots
        let currentStart = sortedTimes[0];
        let currentEnd = sortedTimes[0];

        for (let i = 1; i < sortedTimes.length; i++) {
          if (areConsecutiveTimes(currentEnd, sortedTimes[i])) {
            currentEnd = sortedTimes[i];
          } else {
            mergedRanges.push({ start: currentStart, end: currentEnd });
            currentStart = sortedTimes[i];
            currentEnd = sortedTimes[i];
          }
        }
        mergedRanges.push({ start: currentStart, end: currentEnd });
      }

      mergedRanges.forEach(({ start: startTimeStr, end: endTimeStr }) => {
        // Find a reference date by finding the first day of the week that matches our day
        let referenceDate = new Date(startDate);
        while (getDay(referenceDate) !== dayNumber) {
          referenceDate = addDays(referenceDate, 1);
        }

        // Parse the time strings
        const [startHour, startMinute] = startTimeStr.split(":").map(Number);
        const [endHour, endMinute] = endTimeStr.split(":").map(Number);

        // Create full date objects with both date and time
        const startDateTime = new Date(referenceDate);
        startDateTime.setHours(startHour, startMinute, 0, 0);

        const endDateTime = new Date(referenceDate);
        endDateTime.setHours(endHour, endMinute + 30, 0, 0); // Add 30 minutes for end time

        // Format the dates in ISO 8601 format with +0700 timezone
        const formattedStartTime = formatDateForApi(startDateTime);
        const formattedEndTime = formatDateForApi(endDateTime);

        schedules.push({
          dayOfWeek: dayOfWeekEnum,
          startTime: formattedStartTime,
          endTime: formattedEndTime,
        });
      });
    });

    return schedules;
  };

  // Format date to match the expected API format: yyyy-MM-dd'T'HH:mm:ss.SSS+0700
  const formatDateForApi = (date: Date): string => {
    // Create formatted date string with UTC+7 timezone
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    // Format to yyyy-MM-ddTHH:mm:ss.000+0700
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.000+0700`;
  };

  const updateScheduleFromSelectedTimes = () => {
    const newSchedule = selectedTimes.reduce((acc, { day, time }) => {
      if (!acc[day]) acc[day] = [];
      if (!acc[day].includes(time)) acc[day].push(time);
      return acc;
    }, {} as Record<string, string[]>);
    setFormData((prev) => ({ ...prev, schedule: newSchedule }));
  };

  const handleOpenSchedule = () => {
    // Hide the package form dialog temporarily
    setIsDialogOpen(false);
    // Show the schedule selector
    setIsScheduleOpen(true);
  };

  const handleScheduleSelect = (selectedTimes: TimeSlot[]) => {
    setSelectedTimes(selectedTimes);
    updateScheduleFromSelectedTimes();
    // Close schedule selector
    setIsScheduleOpen(false);
    // Reopen the package form dialog
    setIsDialogOpen(true);
  };

  const handleCancelSchedule = () => {
    // Close schedule selector
    setIsScheduleOpen(false);
    // Reopen the package form dialog
    setIsDialogOpen(true);
  };

  // Hàm mở form thêm khóa học
  const handleAddNewCourse = () => {
    setFormData({
      title: "",
      description: "", // Added description field
      benefits: "",
      price: "",
      startDate: "", // Keep for compatibility but won't be used
      endDate: "", // Keep for compatibility but won't be used
      durationWeeks: "",
      schedule: {},
      imageFile: null,
      introUrl: null,
    });
    setSelectedTimes([]);
    setFormErrors({});
    setEditingPackageId(null);
    setIsDialogOpen(true);
  };

  // Helper function to get day of week enum value
  const getDayOfWeekEnum = (dayNumber: number): string => {
    const days = [
      "SUNDAY",
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
    ];
    return days[dayNumber];
  };

  // Helper function to get the day number from the enum value
  const getDayNumberFromDayOfWeekEnum = (dayOfWeek: string): number => {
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

  return (
    <div className="w-full h-full py-4 px-6">
      <ToastContainer />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">All Courses</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setTrigger((prev) => prev + 1)}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Refresh"}
          </button>
          <button
            onClick={handleAddNewCourse}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading || isSaving}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add New Course
          </button>
        </div>
      </div>
      {packages.length === 0 && !isLoading ? (
        <NoCoursesPlaceholder onAddNewCourse={handleAddNewCourse} />
      ) : (
        <PackageList
          packages={packages}
          isLoading={isLoading}
          onEdit={handleEditPackage}
          onDelete={handleDeletePackage}
        />
      )}
      <PackageForm
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        formData={formData}
        setFormData={setFormData}
        formErrors={formErrors}
        setFormErrors={setFormErrors}
        onSave={handleSavePackage}
        onCancel={() => setIsDialogOpen(false)}
        onOpenSchedule={handleOpenSchedule}
        isEditing={editingPackageId !== null}
        schedule={formData.schedule}
        isSaving={isSaving}
      />
      <ScheduleSelector
        open={isScheduleOpen}
        onOpenChange={setIsScheduleOpen}
        selectedTimes={selectedTimes}
        setSelectedTimes={setSelectedTimes}
        onConfirm={handleScheduleSelect}
        onCancel={handleCancelSchedule}
      />
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this course? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeletePackage}
              disabled={isDeleting}
              className="bg-red-500 hover:bg-red-600 text-white disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default PackagesTeacher;
