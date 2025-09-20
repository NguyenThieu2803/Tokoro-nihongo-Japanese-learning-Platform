/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { Mail, ChevronDown, Camera, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../../context/AppContext";
import {
  getUserProfile,
  updateUserProfile,
  UserInfo,
  UserProfileResponse,
} from "../../../apis/updateUserProfile";
import {
  showSuccessToast,
  showWarningToast,
  showInfoToast,
  showErrorToast,
} from "../../../utils/toast";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Input } from "@headlessui/react";
import { changePassword } from "../../../apis/auth";

// Define interface for password change form data
interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function ProfilePage() {
  // Tab state
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");

  // Profile state
  const [userData, setUserData] = useState<UserProfileResponse>({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    address: "",
    country: "",
    gender: true,
    level: {
      levelId: "",
      levelName: "N5",
    },
    avatar: "",
  });

  const [formData, setFormData] = useState<Partial<UserInfo>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string>("N5");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {  updateUser } = useAuth();

  // Password change state
  const [passwordFormData, setPasswordFormData] =
    useState<ChangePasswordRequest>({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  const [passwordErrors, setPasswordErrors] = useState<{
    [key: string]: string;
  }>({});
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const response = await getUserProfile();
      if (response.result) {
        const userDataWithLevel = {
          ...response.result,
          level: response.result.level || { levelId: "", levelName: "N5" },
        };
        setUserData(userDataWithLevel);
        if (userDataWithLevel.level && userDataWithLevel.level.levelName) {
          setSelectedLevel(userDataWithLevel.level.levelName);
        }
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      showErrorToast("Không thể tải thông tin người dùng");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  // Profile validation functions
  const validateField = (name: string, value: string | boolean): string => {
    switch (name) {
      case "firstName":
      case "lastName":
        return validateName(value as string);
      case "email":
        return validateEmail(value as string);
      case "phoneNumber":
        return validatePhoneNumber(value as string);
      case "country":
        return validateCountry(value as string);
      case "address":
        return validateAddress(value as string);
      default:
        return "";
    }
  };

  const validateName = (value: string): string => {
    if (!value || !value.trim()) return "Trường này không được để trống";
    if (/\d/.test(value)) return "Tên không được chứa số";
    if (value.length > 50) return "Tên không được vượt quá 50 ký tự";
    return "";
  };

  const validateEmail = (value: string): string => {
    if (!value || !value.trim()) return "Email không được để trống";
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) {
      return "Email không hợp lệ";
    }
    return "";
  };

  const validatePhoneNumber = (value: string): string => {
    if (value && value.trim() && !/^[0-9+\-\s]{10,15}$/.test(value)) {
      return "Số điện thoại không hợp lệ";
    }
    return "";
  };

  const validateCountry = (value: string): string => {
    if (value && (/^\d+$/.test(value) || /^0+$/.test(value))) {
      return "Tên quốc gia không hợp lệ";
    }
    return "";
  };

  const validateAddress = (value: string): string => {
    if (value && (/^\d+$/.test(value) || /^0+$/.test(value))) {
      return "Địa chỉ không hợp lệ";
    }
    return "";
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const errorMessage = validateField(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: errorMessage,
    }));
    if (value !== userData[name as keyof UserProfileResponse]) {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    } else {
      const newFormData = { ...formData };
      delete newFormData[name as keyof UserInfo];
      setFormData(newFormData);
    }
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;
    setSelectedLevel(value);
    setFormData((prev) => ({
      ...prev,
      levelName: value,
    }));
  };

  const handleGenderChange = (value: boolean) => {
    if (value !== userData.gender) {
      setFormData((prev) => ({
        ...prev,
        gender: value,
      }));
    } else {
      const newFormData = { ...formData };
      delete newFormData.gender;
      setFormData(newFormData);
    }
  };

  const validateForm = () => {
    const requiredFields = ["firstName", "lastName"];
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    Object.entries(formData).forEach(([key, value]) => {
      if (typeof value === "string") {
        const error = validateField(key, value);
        if (error) {
          newErrors[key] = error;
          isValid = false;
        }
      }
    });

    requiredFields.forEach((field) => {
      if (!formData[field as keyof UserInfo]) {
        const currentValue = userData[
          field as keyof UserProfileResponse
        ] as string;
        const error = validateField(field, currentValue);
        if (error) {
          newErrors[field] = error;
          isValid = false;
        }
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    try {
      if (isSubmitting) return;
      setIsSubmitting(true);

      if (!validateForm()) {
        showWarningToast("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
      }

      if (Object.keys(formData).length === 0 && !avatarFile) {
        showInfoToast("Không có thay đổi nào để cập nhật");
        return;
      }

      const levelName = formData.levelName || selectedLevel || "N5";

      const completeFormData: UserInfo = {
        firstName:
          formData.firstName !== undefined
            ? formData.firstName
            : userData.firstName,
        lastName:
          formData.lastName !== undefined
            ? formData.lastName
            : userData.lastName,
        phoneNumber:
          formData.phoneNumber !== undefined
            ? formData.phoneNumber
            : userData.phoneNumber || "",
        address:
          formData.address !== undefined
            ? formData.address
            : userData.address || "",
        country:
          formData.country !== undefined
            ? formData.country
            : userData.country || "",
        gender:
          formData.gender !== undefined ? formData.gender : userData.gender,
        levelName: levelName,
      };

      const response = await updateUserProfile(completeFormData, avatarFile);
      if (response.success) {
        showSuccessToast(response.message || "Cập nhật thông tin thành công!");
        console.log("Update profile success:", response.message);
        const updatedFullName = `${completeFormData.firstName} ${completeFormData.lastName}`;
        const updatedAvatar = response.result?.avatar || userData.avatar;
        updateUser({ fullName: updatedFullName, avatar: updatedAvatar });
        fetchUserData();
        setFormData({});
        setErrors({});
        setAvatarFile(null);
        setAvatarPreview(null);
      }
    } catch (error: any) {
      console.error("Error updating profile:", error);
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        const formattedErrors: { [key: string]: string } = {};

        Object.entries(backendErrors).forEach(([key, messages]) => {
          formattedErrors[key] = Array.isArray(messages)
            ? messages[0]
            : (messages as string);
        });

        setErrors(formattedErrors);
        showErrorToast("Vui lòng kiểm tra lại thông tin nhập vào");
      } else {
        showErrorToast(
          error.response?.data?.message || "Không thể cập nhật thông tin"
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      const previewUrl = URL.createObjectURL(file);
      setAvatarPreview(previewUrl);
    }
  };

  // Password change functions
  const validatePasswordField = (name: string, value: string): string => {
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
    if (value !== passwordFormData.newPassword)
      return "Confirm password does not match";
    return "";
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordFormData((prev: ChangePasswordRequest) => ({
      ...prev,
      [name]: value,
    }));
    const errorMessage = validatePasswordField(name, value);
    setPasswordErrors((prev) => ({
      ...prev,
      [name]: errorMessage,
    }));
  };

  const validatePasswordForm = () => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    Object.entries(passwordFormData).forEach(([key, value]) => {
      const error = validatePasswordField(key, value as string);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    setPasswordErrors(newErrors);
    return isValid;
  };

  const handlePasswordSubmit = async () => {
    try {
      if (isPasswordSubmitting) return;
      setIsPasswordSubmitting(true);

      if (!validatePasswordForm()) {
        showWarningToast("Please check the entered information");
        setIsPasswordSubmitting(false);
        return;
      }

      // Call API to change password
      const response = await changePassword({
        passOld: passwordFormData.currentPassword,
        passNew: passwordFormData.newPassword,
      });

      if (response.success) {
        showSuccessToast(response.message || "Password changed successfully!");
        setPasswordFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordErrors({});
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

        setPasswordErrors(formattedErrors);
        showErrorToast("Please check the entered information");
      } else {
        showErrorToast(
          error.response?.data?.message || "Unable to change password"
        );
      }
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  const togglePasswordVisibility = (field: keyof typeof showPasswords) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center mt-[-50px]">
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="text-xl text-gray-600">Loading...</div>
          </div>
        ) : (
          <div className="w-full max-w-6xl mx-auto bg-white rounded-lg shadow-lg flex flex-col md:flex-row overflow-hidden">
            {/* Sidebar */}
            <div className="w-full md:w-1/3 p-6 bg-gray-50 border-r border-gray-200">
              <div className="flex flex-col items-center mb-6">
                {/* Profile Avatar Section */}
                <div className="relative mb-4">
                  <div className="w-28 h-28 rounded-full overflow-hidden bg-gray-200 border-4 border-white shadow-md">
                    <img
                      src={
                        avatarPreview ||
                        userData.avatar ||
                        "/api/placeholder/96/96"
                      }
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer shadow-md">
                    <label htmlFor="avatar-upload" className="cursor-pointer">
                      <Camera size={18} color="white" />
                      <Input
                        id="avatar-upload"
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                  {avatarPreview && (
                    <button
                      onClick={() => {
                        setAvatarPreview(null);
                        setAvatarFile(null);
                      }}
                      className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 shadow-md"
                      title="Remove new image"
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
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  )}
                </div>
                {/* Name and Email */}
                <h2 className="text-xl font-semibold text-gray-800 mb-1">
                  {userData.firstName} {userData.lastName}
                </h2>
                <p className="text-gray-500 text-sm mb-4">{userData.email}</p>

                {/* Avatar Upload Notification */}
                {avatarFile && (
                  <div className="w-full bg-green-600 text-white text-center py-2 rounded-lg text-sm mb-4">
                    New photo selected
                  </div>
                )}

                {/* Navigation Tabs */}
                <div className="w-full flex border-b border-gray-200 mb-2">
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`flex-1 py-3 font-medium text-sm ${
                      activeTab === "profile"
                        ? "text-blue-600 border-b-2 border-blue-600"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Update Profile
                  </button>
                  <button
                    onClick={() => setActiveTab("security")}
                    className={`flex-1 py-3 font-medium text-sm ${
                      activeTab === "security"
                        ? "text-blue-600 border-b-2 border-blue-600"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Security
                  </button>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8 overflow-y-auto">
              {activeTab === "profile" ? (
                <>
                  <h1 className="text-2xl font-bold text-gray-800 mb-6">
                    Personal information
                  </h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* First Name */}
                    <div className="mb-2">
                      <label
                        htmlFor="firstName"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        value={
                          formData.firstName !== undefined
                            ? formData.firstName
                            : userData.firstName
                        }
                        onChange={handleChange}
                        placeholder="Your First Name"
                        className={`w-full p-3 border ${
                          errors.firstName
                            ? "border-red-500"
                            : "border-gray-300"
                        } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                      />
                      {errors.firstName && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.firstName}
                        </div>
                      )}
                    </div>

                    {/* Last Name */}
                    <div className="mb-2">
                      <label
                        htmlFor="lastName"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        value={
                          formData.lastName !== undefined
                            ? formData.lastName
                            : userData.lastName
                        }
                        onChange={handleChange}
                        placeholder="Your Last Name"
                        className={`w-full p-3 border ${
                          errors.lastName ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                      />
                      {errors.lastName && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.lastName}
                        </div>
                      )}
                    </div>

                    {/* Email */}
                    <div className="mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Email Address{" "}
                        <span className="text-gray-400">(Non-editable)</span>
                      </label>
                      <div className="flex items-center p-3 bg-gray-100 border border-gray-300 rounded-lg">
                        <div className="mr-3 p-2 bg-blue-100 rounded-full">
                          <Mail size={10} className="text-blue-500" />
                        </div>
                        <div className="text-gray-800">{userData.email}</div>
                      </div>
                    </div>

                    {/* Gender */}
                    <div className="mb-2">
                      <label
                        htmlFor="gender"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Gender
                      </label>
                      <div className="relative">
                        <select
                          id="gender"
                          name="gender"
                          value={
                            (
                              formData.gender !== undefined
                                ? formData.gender
                                : userData.gender
                            )
                              ? "male"
                              : "female"
                          }
                          onChange={(e) =>
                            handleGenderChange(e.target.value === "male")
                          }
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition-all"
                        >
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                          <ChevronDown size={20} className="text-gray-400" />
                        </div>
                      </div>
                    </div>

                    {/* Country */}
                    <div className="mb-2">
                      <label
                        htmlFor="country"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Country
                      </label>
                      <input
                        type="text"
                        id="country"
                        name="country"
                        value={
                          formData.country !== undefined
                            ? formData.country
                            : userData.country || ""
                        }
                        onChange={handleChange}
                        placeholder="Your Country"
                        className={`w-full p-3 border ${
                          errors.country ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                      />
                      {errors.country && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.country}
                        </div>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div className="mb-2">
                      <label
                        htmlFor="phoneNumber"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        value={
                          formData.phoneNumber !== undefined
                            ? formData.phoneNumber
                            : userData.phoneNumber || ""
                        }
                        onChange={handleChange}
                        placeholder="Your Phone Number"
                        className={`w-full p-3 border ${
                          errors.phoneNumber
                            ? "border-red-500"
                            : "border-gray-300"
                        } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                      />
                      {errors.phoneNumber && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.phoneNumber}
                        </div>
                      )}
                    </div>

                    {/* Address */}
                    <div className="mb-2">
                      <label
                        htmlFor="address"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Address
                      </label>
                      <input
                        type="text"
                        id="address"
                        name="address"
                        value={
                          formData.address !== undefined
                            ? formData.address
                            : userData.address || ""
                        }
                        onChange={handleChange}
                        placeholder="Your Address"
                        className={`w-full p-3 border ${
                          errors.address ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`}
                      />
                      {errors.address && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.address}
                        </div>
                      )}
                    </div>

                    {/* Language Level */}
                    <div className="mb-2">
                      <label
                        htmlFor="levelName"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Language Level
                      </label>
                      <div className="relative">
                        <select
                          id="levelName"
                          name="levelName"
                          value={selectedLevel}
                          onChange={handleSelectChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition-all"
                        >
                          <option value="N1">N1</option>
                          <option value="N2">N2</option>
                          <option value="N3">N3</option>
                          <option value="N4">N4</option>
                          <option value="N5">N5</option>
                        </select>
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                          <ChevronDown size={20} className="text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form Buttons */}
                  <div className="flex justify-end space-x-4 mt-3">
                    <button
                      onClick={() => {
                        setFormData({});
                        setErrors({});
                        setAvatarFile(null);
                        setAvatarPreview(null);
                        fetchUserData();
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
                      {isSubmitting ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </>
              ) : (
                <>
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
                          value={passwordFormData.currentPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter current password"
                          className={`w-full p-3 border ${
                            passwordErrors.currentPassword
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
                      {passwordErrors.currentPassword && (
                        <div className="text-red-500 text-sm mt-1">
                          {passwordErrors.currentPassword}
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
                          value={passwordFormData.newPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter new password"
                          className={`w-full p-3 border ${
                            passwordErrors.newPassword
                              ? "border-red-500"
                              : "border-gray-300"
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
                      {passwordErrors.newPassword && (
                        <div className="text-red-500 text-sm mt-1">
                          {passwordErrors.newPassword}
                        </div>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-2">
                      <label
                        htmlFor="confirmPassword"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Confirm New Password{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Input
                          type={showPasswords.confirm ? "text" : "password"}
                          id="confirmPassword"
                          name="confirmPassword"
                          value={passwordFormData.confirmPassword}
                          onChange={handlePasswordChange}
                          placeholder="Confirm new password"
                          className={`w-full p-3 border ${
                            passwordErrors.confirmPassword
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
                      {passwordErrors.confirmPassword && (
                        <div className="text-red-500 text-sm mt-1">
                          {passwordErrors.confirmPassword}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Form Buttons */}
                  <div className="flex justify-end space-x-4 mt-3">
                    <button
                      onClick={() => {
                        setPasswordFormData({
                          currentPassword: "",
                          newPassword: "",
                          confirmPassword: "",
                        });
                        setPasswordErrors({});
                      }}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handlePasswordSubmit}
                      disabled={isPasswordSubmitting}
                      className={`px-6 py-2 rounded-lg transition-colors ${
                        isPasswordSubmitting
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {isPasswordSubmitting ? "Saving..." : "Change Password"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <ToastContainer />
    </>
  );
}

export default ProfilePage;
