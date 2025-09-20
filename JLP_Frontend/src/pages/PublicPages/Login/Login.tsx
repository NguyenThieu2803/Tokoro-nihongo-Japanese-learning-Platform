import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../context/AppContext";
import { API_BASE_URL } from "../../../apis/api-config";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginSchema } from "../../../zod/auth/loginSchema";
import { showWarningToast } from "../../../utils/toast";

function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();

  const [isOAuthErrorShown, setIsOAuthErrorShown] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema(t)),
  });

  const onSubmit = async (data: LoginSchema) => {
    await login(data.email, data.password);
  };

  useEffect(() => {
    const error = decodeURIComponent(searchParams.get("error") || "");
    // console.log("error", error);

    if (error.includes("[access_denied]") && !isOAuthErrorShown) {
      setIsOAuthErrorShown(true); // Ngăn lặp vô hạn
      showWarningToast(t("login.oauthCancel"));
    }
  }, [searchParams, t, isOAuthErrorShown]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 mt-[-40px]">
      <div className="max-w-xl w-full p-6 space-y-4 rounded-xl bg-white shadow-lg">
        {/* Tiêu đề động */}
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-1 text-gray-800">
            {t("login.welcome")}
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
              <span className="font-medium text-base">{t("login.google")}</span>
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
                {t("login.facebook")}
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
              {t("login.or")}
            </span>
          </div>
        </div>

        {/* Form đăng nhập */}
        <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-1">
            <label
              className="text-base font-medium text-gray-700"
              htmlFor="email"
            >
              {t("login.email")}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                id="email"
                {...register("email")}
                type="email"
                placeholder={t("login.email")}
                className="w-full pl-10 pr-4 py-2.5 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              className="text-base font-medium text-gray-700"
              htmlFor="password"
            >
              {t("login.password")}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                id="password"
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder={t("login.password")}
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
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-blue-600 hover:underline font-medium text-sm"
            >
              {t("login.forgotPassword")}
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 text-lg rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg ${
              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting ? t("login.loading") : t("login.loginButton")}
          </button>

          <p className="text-center text-sm text-gray-500 mt-2">
            {t("login.noAccount")}{" "}
            <Link
              to="/register"
              className="text-blue-600 hover:underline font-medium"
            >
              {t("login.register")}
            </Link>
          </p>
        </form>
        <ToastContainer />
      </div>
    </div>
  );
}

export default Login;
