/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../../context/AppContext";
import { Input } from "@headlessui/react";
import {
  showSuccessToast,
  showWarningToast,
  showErrorToast,
} from "../../../utils/toast";
import "react-toastify/dist/ReactToastify.css";
import { changePassword } from "../../../apis/auth";

// Define interface for form data
interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function ChangePasswordPage() {
  // State for form data
  const [formData, setFormData] = useState<ChangePasswordRequest>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const { user } = useAuth();

  // Validate individual fields
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case "currentPassword":
        return validateCurrentPassword(value);
      case "newPassword":
        return validateNewPassword(value);
      case "confirmPassword":
        return validateConfirmPassword(value);
      default:
        return "";
    }
  };

  const validateCurrentPassword = (value: string): string => {
    if (!value) return "Current password cannot be empty";
    return "";
  };

  const validateNewPassword = (value: string): string => {
    if (!value) return "New password cannot be empty";
    if (value.length < 8) return "New password must be at least 8 characters";
    if (!/[A-Z]/.test(value))
      return "New password must contain at least one uppercase letter";
    if (!/[0-9]/.test(value))
      return "New password must contain at least one number";
    if (!/[!@#$%^&*]/.test(value))
      return "New password must contain at least one special character";
    return "";
  };

  const validateConfirmPassword = (value: string): string => {
    if (!value) return "Confirm password cannot be empty";
    if (value !== formData.newPassword)
      return "Confirm password does not match";
    return "";
  };

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: ChangePasswordRequest) => ({
      ...prev,
      [name]: value,
    }));
    const errorMessage = validateField(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: errorMessage,
    }));
  };

  // Validate entire form
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    Object.entries(formData).forEach(([key, value]) => {
      const error = validateField(key, value as string);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      if (isSubmitting) return;
      setIsSubmitting(true);

      if (!validateForm()) {
        showWarningToast("Please check the entered information");
        setIsSubmitting(false);
        return;
      }

      // Call API to change password
      const response = await changePassword({
        passOld: formData.currentPassword,
        passNew: formData.newPassword,
      });

      if (response.success) {
        showSuccessToast(response.message || "Password changed successfully!");
        setFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setErrors({});
      }
    } catch (error: any) {
      console.error("Error changing password:", error);
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        const formattedErrors: { [key: string]: string } = {};

        Object.entries(backendErrors).forEach(([key, messages]) => {
          formattedErrors[key] = Array.isArray(messages)
            ? messages[0]
            : (messages as string);
        });

        setErrors(formattedErrors);
        showErrorToast("Please check the entered information");
      } else {
        showErrorToast(
          error.response?.data?.message || "Unable to change password"
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = (field: keyof typeof showPasswords) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center mt-[-50px]">
      <div className="w-full max-w-6xl mx-auto bg-white rounded-lg shadow-lg flex flex-col md:flex-row overflow-hidden">
        {/* Sidebar */}
        <div className="w-full md:w-1/3 p-6 bg-gray-50 border-r border-gray-200">
          <div className="flex flex-col items-center mb-6">
            <div className="w-28 h-28 rounded-full overflow-hidden bg-gray-200 border-4 border-white shadow-md">
              <img
                src={user?.avatar || "/api/placeholder/96/96"}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mt-4 mb-1">
              {user?.fullName}
            </h2>
            <p className="text-gray-500 text-sm mb-4">{user?.fullName}</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            Change Password
          </h1>
          <div className="grid grid-cols-1 gap-3">
            {/* Current Password */}
            <div className="mb-2">
              <label
                htmlFor="currentPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Current Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Input
                  type={showPasswords.current ? "text" : "password"}
                  id="currentPassword"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Enter current password"
                  className={`w-full p-3 border ${
                    errors.currentPassword
                      ? "border-red-500"
                      : "border-gray-300"
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("current")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {showPasswords.current ? (
                    <EyeOff size={20} className="text-gray-400" />
                  ) : (
                    <Eye size={20} className="text-gray-400" />
                  )}
                </button>
              </div>
              {errors.currentPassword && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.currentPassword}
                </div>
              )}
            </div>

            {/* New Password */}
            <div className="mb-2">
              <label
                htmlFor="newPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                New Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Input
                  type={showPasswords.new ? "text" : "password"}
                  id="newPassword"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  className={`w-full p-3 border ${
                    errors.newPassword ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("new")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {showPasswords.new ? (
                    <EyeOff size={20} className="text-gray-400" />
                  ) : (
                    <Eye size={20} className="text-gray-400" />
                  )}
                </button>
              </div>
              {errors.newPassword && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.newPassword}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="mb-2">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Confirm New Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Input
                  type={showPasswords.confirm ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  className={`w-full p-3 border ${
                    errors.confirmPassword
                      ? "border-red-500"
                      : "border-gray-300"
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirm")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {showPasswords.confirm ? (
                    <EyeOff size={20} className="text-gray-400" />
                  ) : (
                    <Eye size={20} className="text-gray-400" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.confirmPassword}
                </div>
              )}
            </div>
          </div>

          {/* Form Buttons */}
          <div className="flex justify-end space-x-4 mt-3">
            <button
              onClick={() => {
                setFormData({
                  currentPassword: "",
                  newPassword: "",
                  confirmPassword: "",
                });
                setErrors({});
              }}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`px-6 py-2 rounded-lg transition-colors ${
                isSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {isSubmitting ? "Saving..." : "Change Password"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordPage;
