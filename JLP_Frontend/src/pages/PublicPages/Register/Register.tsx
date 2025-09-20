import type React from "react";
import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { register } from "../../../apis/auth";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { showErrorToast, showSuccessToast } from "../../../utils/toast";
import {
  isValidEmail,
  isValidPassword,
  isValidConfirmPassword,
  isValidAllField,
  isValidPrivacyPolicy,
} from "../../../utils/validation";
import { useTranslation } from "react-i18next";
import { API_BASE_URL } from "../../../apis/api-config";

export default function SignUpForm() {
  const { t, i18n } = useTranslation(); // Lấy cả i18n để debug
  console.log("Current language:", i18n.language); // Debug ngôn ngữ hiện tại
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [cheked, setCheked] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showErrorToast(t("register.invalidEmail"));
      return;
    }
    if (!isValidPassword(password)) {
      showErrorToast(t("register.invalidPassword"));
      return;
    }
    if (!isValidConfirmPassword(password, confirmPassword)) {
      showErrorToast(t("register.passwordMismatch"));
      return;
    }
    if (!isValidAllField(email, password, confirmPassword)) {
      showErrorToast(t("register.fillAllFields"));
      return;
    }
    if (!isValidPrivacyPolicy(cheked)) {
      showErrorToast(t("register.acceptPrivacyPolicy"));
      return;
    }
    try {
      const response = await register({ email, password });
      if (response.success) {
        showSuccessToast(t("register.registerSuccess"));
        setTimeout(() => {
          navigate("/login");
        }, 1000);
      } else {
        showErrorToast(response.data.message);
      }
    } catch (error) {
      showErrorToast(t("register.registerFail"));
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 mt-[-40px]">
      <div className="max-w-xl w-full p-6 space-y-4 rounded-xl bg-white shadow-lg">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-1 text-gray-800">
            {t("register.welcome")}
          </h2>

          {/* Chỉ hiển thị nút Google & Facebook khi là ứng viên */}
          <div className="grid grid-cols-2 gap-3 mt-4 mb-4">
            <Link
              to={API_BASE_URL + "/oauth2/login/google"}
              className="flex items-center justify-center gap-2 p-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors bg-white shadow-sm"
            >
              <img
                src="https://www.google.com/favicon.ico"
                alt="Google"
                className="w-5 h-5"
              />
              <span className="font-medium text-base">
                {t("register.google")}
              </span>
            </Link>
            <Link
              to={API_BASE_URL + "/oauth2/login/facebook"}
              className="flex items-center justify-center gap-2 p-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors bg-white shadow-sm"
            >
              <img
                src="https://www.facebook.com/favicon.ico"
                alt="Facebook"
                className="w-5 h-5"
              />
              <span className="font-medium text-base">
                {t("register.facebook")}
              </span>
            </Link>
          </div>
        </div>

        {/* Đường kẻ phân cách */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-4 text-gray-500 font-medium">
              {t("register.or")}
            </span>
          </div>
        </div>

        <form className="space-y-3" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label
              className="text-base font-medium text-gray-700"
              htmlFor="email"
            >
              {t("register.email")}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("register.email")}
                className="w-full pl-10 pr-4 py-2.5 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              className="text-base font-medium text-gray-700"
              htmlFor="password"
            >
              {t("register.password")}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder={t("register.password")}
                className="w-full pl-10 pr-10 py-2.5 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label
              className="text-base font-medium text-gray-700"
              htmlFor="confirmPassword"
            >
              {t("register.confirmPassword")}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                id="confirmPassword"
                onChange={(e) => setConfirmPassword(e.target.value)}
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                placeholder={t("register.confirmPassword")}
                className="w-full pl-10 pr-10 py-2.5 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 mt-2">
            <input
              type="checkbox"
              checked={cheked}
              onChange={(e) => setCheked(e.target.checked)}
              id="terms"
              className="mt-1 h-5 w-5 border-gray-300 rounded text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="terms" className="text-sm text-gray-600">
              {t("register.terms")}{" "}
              <a href="#" className="text-blue-600 hover:underline font-medium">
                {t("register.termsOfService")}
              </a>{" "}
              {t("register.and")}{" "}
              <a href="#" className="text-blue-600 hover:underline font-medium">
                {t("register.privacyPolicy")}
              </a>
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 text-lg rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg"
          >
            {t("register.registerButton")}
          </button>

          <div className="text-center text-sm text-gray-500">
            Already have an account ?
            <Link
              to="/login"
              className="text-blue-600 hover:underline font-medium ml-1"
            >
              Login Here
            </Link>
          </div>
        </form>
        <ToastContainer />
      </div>
    </div>
  );
}
