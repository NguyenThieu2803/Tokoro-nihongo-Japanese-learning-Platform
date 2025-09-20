import type React from "react";
import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface PackageFormProps {
  formData: {
    title: string;
    description: string; // Added description field
    benefits: string;
    price: string;
    startDate: string; // Keep in type but will remove from UI
    endDate: string; // Add this field to match PackageTeacher state
    durationWeeks: string;
    schedule: Record<string, string[]>;
    imageFile: File | null; // Change to File type instead of string
    introUrl?: string | null;
  };
  setFormData: React.Dispatch<
    React.SetStateAction<{
      title: string;
      description: string; // Added description field
      benefits: string;
      price: string;
      startDate: string; // Keep in type but will remove from UI
      endDate: string; // Add this field here too
      durationWeeks: string;
      schedule: Record<string, string[]>;
      imageFile: File | null; // Change to File type here as well
      introUrl?: string | null;
    }>
  >;
  formErrors: Record<string, string>;
  setFormErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSave: () => void;
  onCancel: () => void;
  onOpenSchedule: () => void;
  isEditing: boolean;
  schedule: Record<string, string[]>;
  isSaving?: boolean; // Add this prop
  open: boolean; // New prop to control dialog open state
  onOpenChange: (open: boolean) => void; // New prop to handle open state changes
}

const PackageForm: React.FC<PackageFormProps> = ({
  formData,
  setFormData,
  formErrors,
  setFormErrors,
  onSave,
  onCancel,
  onOpenSchedule,
  isEditing,
  schedule,
  isSaving = false, // Add default value
  open,
  onOpenChange,
}) => {
  // Create separate state tracking for create and update operations
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  // Add new state to track file validation errors
  const [hasFileError, setHasFileError] = useState(false);

  // Update the internal states when isSaving changes
  useEffect(() => {
    if (isEditing) {
      setIsUpdating(isSaving);
      setIsCreating(false);
    } else {
      setIsCreating(isSaving);
      setIsUpdating(false);
    }
  }, [isSaving, isEditing]);

  // Reset the creation/update state when dialog opens
  useEffect(() => {
    if (open) {
      setIsCreating(false);
      setIsUpdating(false);
      // Clear all form errors when dialog opens
      setFormErrors({});
    }
  }, [open, setFormErrors]);

  const groupConsecutiveTimeSlots = (
    times: string[]
  ): { start: string; end: string }[] => {
    if (!times || times.length === 0) return [];
    const sortedTimes = [...times].sort((a, b) => a.localeCompare(b));
    const ranges: { start: string; end: string }[] = [];
    let currentRangeStart = sortedTimes[0];
    let currentRangeEnd = sortedTimes[0];

    for (let i = 1; i < sortedTimes.length; i++) {
      const currentTime = sortedTimes[i];
      const [currentHour, currentMinute] = currentTime.split(":").map(Number);
      const [prevEndHour, prevEndMinute] = currentRangeEnd
        .split(":")
        .map(Number);

      const currentDate = new Date();
      currentDate.setHours(currentHour, currentMinute, 0, 0);
      const prevEndDate = new Date();
      prevEndDate.setHours(prevEndHour, prevEndMinute, 0, 0);

      const expectedNextTime = new Date(prevEndDate.getTime() + 30 * 60 * 1000);
      const expectedNextTimeString = `${String(
        expectedNextTime.getHours()
      ).padStart(2, "0")}:${String(expectedNextTime.getMinutes()).padStart(
        2,
        "0"
      )}`;

      if (currentTime === expectedNextTimeString) {
        currentRangeEnd = currentTime;
      } else {
        ranges.push({ start: currentRangeStart, end: currentRangeEnd });
        currentRangeStart = currentTime;
        currentRangeEnd = currentTime;
      }
    }
    ranges.push({ start: currentRangeStart, end: currentRangeEnd });
    return ranges;
  };

  const formatTimeRange = (range: { start: string; end: string }): string => {
    // Calculate the end time by adding 30 minutes to the end time
    const [endHours, endMinutes] = range.end.split(":").map(Number);
    const endTime = new Date();
    endTime.setHours(endHours, endMinutes + 30, 0, 0);
    const formattedEndTime = `${endTime
      .getHours()
      .toString()
      .padStart(2, "0")}:${endTime.getMinutes().toString().padStart(2, "0")}`;

    return `${range.start} → ${formattedEndTime}`;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type immediately when selected
      const validImageTypes = ["image/png", "image/jpeg", "image/jpg"];
      const fileName = file.name.toLowerCase();
      const validExtensions = [".png", ".jpg", ".jpeg"];
      const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));

      if (!validImageTypes.includes(file.type) || !hasValidExtension) {
        // Invalid file type detected
        setFormErrors(prev => ({
          ...prev,
          introUrl: "Only PNG, JPG, JPEG files are allowed"
        }));
        setHasFileError(true);

        // Reset the file input value to clear the selection
        e.target.value = "";
        return;
      }

      // Valid file - clear any previous errors
      if (formErrors.introUrl) {
        setFormErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.introUrl;
          return newErrors;
        });
      }
      setHasFileError(false);

      const imageUrl = URL.createObjectURL(file);
      setFormData((prev) => ({
        ...prev,
        introUrl: imageUrl,
        imageFile: file,
      }));
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, introUrl: null, imageFile: null }));
    // Clear any file errors when image is removed
    if (formErrors.introUrl) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.introUrl;
        return newErrors;
      });
    }
    setHasFileError(false);
  };

  // Add validation function to check all required fields
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = "Title is required";
    }

    if (!formData.description.trim()) {
      errors.description = "Description is required";
    }

    if (!formData.benefits.trim()) {
      errors.benefits = "Benefits are required";
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      errors.price = "Valid price is required";
    }

    if (!formData.durationWeeks || parseInt(formData.durationWeeks) <= 0) {
      errors.durationWeeks = "Valid duration is required";
    }

    if (Object.keys(schedule).length === 0) {
      errors.schedule = "Schedule is required";
    }

    // Image validation: require image for new packages OR when updating if no image exists
    if ((!isEditing && !formData.imageFile && !formData.introUrl) ||
      (isEditing && !formData.imageFile && !formData.introUrl)) {
      errors.introUrl = "Introduction image is required";
    }

    // Update the form errors state
    setFormErrors(errors);

    // Return true if no errors, false otherwise
    return Object.keys(errors).length === 0;
  };

  // Modified function to check for file errors
  const handleSave = () => {
    if (!isCreating && !isUpdating) {
      // First validate the form
      const isValid = validateForm();

      // Only proceed if validation passes and there's no file error
      if (isValid && !hasFileError) {
        // Set local state to show loading indicator
        if (isEditing) {
          setIsUpdating(true);
        } else {
          setIsCreating(true);
        }
        // Then call the provided onSave method
        onSave();
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] w-[95vw] max-h-[85vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-blue-700">
            {isEditing ? "Update Course" : "Create New Course"}
          </DialogTitle>
          <p className="text-gray-500 text-sm mt-1">
            {isEditing
              ? "Update your course details below"
              : "Fill in the details to create a new course offering"}
          </p>
        </DialogHeader>

        <div className="py-6 space-y-6">
          {/* Basic Information Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider border-b pb-2">
              Basic Information
            </h3>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <label
                  htmlFor="title"
                  className="flex items-center text-sm font-medium text-gray-700"
                >
                  Title <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter course title"
                  className={`w-full px-4 py-2.5 border rounded-lg text-base ${formErrors.title ? "border-red-500 bg-red-50" : "border-gray-300"
                    } focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
                {formErrors.title && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    {formErrors.title}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <label
                htmlFor="description"
                className="flex items-center text-sm font-medium text-gray-700"
              >
                Description <span className="text-red-500 ml-1">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter a comprehensive description of what students will learn"
                rows={4}
                className={`w-full px-4 py-2.5 border rounded-lg text-base ${formErrors.description ? "border-red-500 bg-red-50" : "border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
              />
              {formErrors.description && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  {formErrors.description}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Tip: A good description increases student interest and enrollment
              </p>
            </div>
          </div>

          {/* Media Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider border-b pb-2">
              Course Media
            </h3>

            <div className="grid gap-2">
              <label
                htmlFor="introUrl"
                className="flex items-center text-sm font-medium text-gray-700"
              >
                Introduction Image <span className="text-red-500 ml-1">*</span>
              </label>

              <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="flex-1 w-full">
                    <div className="flex items-center justify-center">
                      <label htmlFor="introUrl" className="cursor-pointer w-full">
                        <div className="flex flex-col items-center justify-center py-3">
                          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500 mb-2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                          </svg>
                          <p className="text-sm text-gray-600 font-medium">
                            {formData.introUrl ? "Change image" : "Upload image"}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG, JPEG (max 5MB)
                          </p>
                        </div>
                      </label>
                      <input
                        id="introUrl"
                        name="introUrl"
                        type="file"
                        accept="image/png, image/jpeg, image/jpg"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {formData.introUrl && (
                    <div className="relative w-32 h-32">
                      <img
                        src={formData.introUrl}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-md border border-gray-200"
                      />
                      <Button
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white border border-gray-300 flex items-center justify-center text-gray-500 hover:text-gray-700 shadow-sm"
                      >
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
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {formErrors.introUrl && (
                <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  {formErrors.introUrl}
                </p>
              )}
            </div>
          </div>

          {/* Course Details Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider border-b pb-2">
              Course Details
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <label
                  htmlFor="price"
                  className="flex items-center text-sm font-medium text-gray-700"
                >
                  Price (VND) <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                    ₫
                  </span>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="Enter price in VND"
                    className={`w-full pl-8 px-4 py-2.5 border rounded-lg text-base ${formErrors.price ? "border-red-500 bg-red-50" : "border-gray-300"
                      } focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                  />
                </div>
                {formErrors.price && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    {formErrors.price}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label
                  htmlFor="durationWeeks"
                  className="flex items-center text-sm font-medium text-gray-700"
                >
                  Duration (Weeks) <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <input
                    id="durationWeeks"
                    name="durationWeeks"
                    type="number"
                    min="1"
                    max="25"
                    value={formData.durationWeeks}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 border rounded-lg text-base ${formErrors.durationWeeks ? "border-red-500 bg-red-50" : "border-gray-300"
                      } focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500">
                    weeks
                  </span>
                </div>
                {formErrors.durationWeeks && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    {formErrors.durationWeeks}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <label
                htmlFor="benefits"
                className="flex items-center text-sm font-medium text-gray-700"
              >
                Benefits <span className="text-red-500 ml-1">*</span>
              </label>
              <textarea
                id="benefits"
                name="benefits"
                value={formData.benefits}
                onChange={handleInputChange}
                placeholder="List each benefit on a new line (e.g., 'Learn Japanese grammar basics', 'Practice conversation skills')"
                rows={4}
                className={`w-full px-4 py-2.5 border rounded-lg text-base ${formErrors.benefits ? "border-red-500 bg-red-50" : "border-gray-300"
                  } focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
              />
              {formErrors.benefits && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  {formErrors.benefits}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Tip: List specific outcomes students will achieve after completing your course
              </p>
            </div>
          </div>

          {/* Schedule Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider border-b pb-2">
              Schedule
            </h3>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center text-sm font-medium text-gray-700">
                  Weekly Class Schedule <span className="text-red-500 ml-1">*</span>
                </label>
                <button
                  className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-md text-sm flex items-center gap-2 transition-colors font-medium"
                  onClick={onOpenSchedule}
                  disabled={!formData.durationWeeks}
                  type="button"
                >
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
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <span>Select Schedule</span>
                </button>
              </div>
              {formErrors.schedule && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  {formErrors.schedule}
                </p>
              )}

              {Object.keys(schedule).length > 0 ? (
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 max-h-48 overflow-y-auto">
                  <div className="grid gap-4 md:grid-cols-2">
                    {Object.entries(schedule).map(([day, times]) => (
                      <div key={day} className="mb-1">
                        <span className="inline-block px-3 py-1.5 bg-blue-100 text-blue-800 rounded-lg font-medium mb-2">
                          {day}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {groupConsecutiveTimeSlots(times).map(
                            (range, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-3 py-1.5 bg-white border border-blue-200 text-blue-700 rounded-md text-sm shadow-sm"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                                  <circle cx="12" cy="12" r="10"></circle>
                                  <polyline points="12 6 12 12 16 14"></polyline>
                                </svg>
                                {formatTimeRange(range)}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 flex flex-col items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 mb-2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <p className="text-sm text-gray-500">No schedule selected</p>
                  <p className="text-xs text-gray-400 mt-1">Click 'Select Schedule' to choose class days and times</p>
                </div>
              )}
            </div>
          </div>

          {/* API Error Message */}
          {formErrors.api && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">
                    {formErrors.api}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex space-x-4 border-t pt-4">
          {/* Instructions note */}
          <div className="flex-1 text-xs text-gray-500 mr-4 hidden md:block">
            <p className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              Fields marked with <span className="text-red-500 mx-1">*</span> are required
            </p>
          </div>

          {/* Action Buttons */}
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isCreating || isUpdating}
            className={`px-5 ${isCreating || isUpdating ? "opacity-50" : ""}`}
          >
            Cancel
          </Button>

          {/* Create/Update Button with different handling */}
          {isEditing ? (
            <Button
              type="button"
              onClick={!isUpdating ? handleSave : undefined}
              disabled={isUpdating || hasFileError}
              className={`relative px-5 py-2.5 ${isUpdating || hasFileError ? "opacity-70" : ""}`}
            >
              {isUpdating && (
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  <svg
                    className="animate-spin h-4 w-4 text-white"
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
                </span>
              )}
              <span className={isUpdating ? "pl-6" : ""}>
                {isUpdating ? "Updating..." : "Update Course"}
              </span>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={!isCreating ? handleSave : undefined}
              disabled={isCreating || hasFileError}
              className={`relative px-5 py-2.5 ${isCreating || hasFileError ? "opacity-70" : ""}`}
            >
              {isCreating && (
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  <svg
                    className="animate-spin h-4 w-4 text-white"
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
                </span>
              )}
              <span className={isCreating ? "pl-6" : ""}>
                {isCreating ? "Creating..." : "Create Course"}
              </span>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PackageForm;
