import { useState, useEffect } from "react";
import { apiService } from "../../../apis/api-config";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Loader2, Mail, Lock, CheckCircle, ArrowRight } from "lucide-react";
// Import useNavigate if React Router is available
// import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  // const navigate = useNavigate(); // If React Router is available
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // go back if already logged in
  useEffect(() => {
    if (localStorage.getItem("userInfo")) {
      window.history.back();
    }
  }, []);

  // Clear error when changing steps
  useEffect(() => {
    setError("");
  }, [step]);

  // Debug current step
  useEffect(() => {
    console.log("Current step:", step);
  }, [step]);

  const sendOtp = async () => {
    if (!email) {
      setError("Please enter email!");
      toast.error("Please enter email!");
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Invalid email format!");
      toast.error("Invalid email format!");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      console.log("Sending OTP to:", email);
      const res = await apiService.post("/auth/otp", { email });
      console.log("OTP API response:", res.data);

      toast.success(res.data.message || "OTP sent successfully");

      // Ensure step update happens after API response
      setTimeout(() => {
        setStep(2);
        console.log("Step should now be 2");
      }, 100);

    } catch (error: any) {
      console.error("OTP sending error:", error);
      const errorMessage = error?.response?.data?.message || "OTP sending failed!";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp) {
      setError("Please enter OTP code!");
      toast.error("Please enter OTP code!");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await apiService.post("/auth/otp-confirm", { email, otp });

      if (res.data.success) {
        toast.success("OTP verified successfully!");
        setStep(3);
      } else {
        setError(res.data.message || "Invalid OTP!");
        toast.error(res.data.message || "Invalid OTP!");
        setOtp(""); // Clear OTP input for retry
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Invalid OTP!";
      setError(errorMessage);
      toast.error(errorMessage);
      setOtp(""); // Clear OTP input for retry
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!password || !confirmPassword) {
      setError("Please fill in all information!");
      toast.error("Please fill in all information!");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      toast.error("Passwords do not match!");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await apiService.post("/auth/reset-password", {
        email,
        passNew: password,
        passNewComfirm: confirmPassword,
      });

      if (res.data.success) {
        toast.success(res.data.message || "Password changed successfully!");
        setStep(4);
      } else {
        setError(res.data.message || "Password reset failed!");
        toast.error(res.data.message || "Password reset failed!");
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Password reset failed!";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    setIsLoading(true);
    setError("");

    try {
      const res = await apiService.post("/auth/otp", { email });
      toast.success(res.data.message || "OTP resent successfully");
      setOtp(""); // Clear OTP input
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Failed to resend OTP";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const goToLogin = () => {
    // If using React Router
    // navigate("/login");

    // If not using React Router, use a safer approach than direct page changes
    window.location.replace("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
      <div className="absolute inset-0 bg-white/30 backdrop-blur-sm"></div>

      <div className="relative w-full max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 transform hover:shadow-xl p-6 border border-gray-100">
          <div className="text-center mb-6">
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Reset Password
            </h2>
            <p className="text-gray-500 text-sm">
              {step === 1 && "Enter email to receive verification code"}
              {step === 2 && "Enter OTP code sent to your email"}
              {step === 3 && "Create new password for your account"}
              {step === 4 && "Password has been reset successfully"}
            </p>
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${i < step
                      ? "bg-green-500 text-white"
                      : i === step
                        ? "bg-blue-500 text-white"
                        : "bg-gray-200 text-gray-500"
                      }`}
                  >
                    {i < step ? <CheckCircle className="w-5 h-5" /> : i}
                  </div>
                  <div
                    className={`text-xs mt-1 ${i === step ? "text-blue-500 font-medium" : "text-gray-500"
                      }`}
                  >
                    {i === 1 && "Email"}
                    {i === 2 && "OTP"}
                    {i === 3 && "Password"}
                    {i === 4 && "Complete"}
                  </div>
                </div>
              ))}
            </div>

            <div className="relative">
              {step === 1 && (
                <div
                  className="space-y-4"
                  style={{ animation: "fadeIn 0.3s ease-out forwards" }}
                >
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="Enter your email"
                      className="pl-10 pr-4 py-3 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className={`flex items-center justify-center w-full py-3 px-4 rounded-lg text-white font-medium transition-all duration-300 ${isLoading
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600 active:bg-blue-700"
                      }`}
                    onClick={() => !isLoading && sendOtp()}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2
                          className="w-5 h-5 mr-2"
                          style={{ animation: "spin 1s linear infinite" }}
                        />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send OTP code
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {step === 2 && (
                <div
                  className="space-y-4"
                  style={{ animation: "fadeIn 0.3s ease-out forwards" }}
                >
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter OTP code"
                      className="pl-4 pr-4 py-3 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-center font-medium tracking-wider"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      maxLength={6}
                    />
                  </div>
                  <div className="text-center text-sm text-gray-500 mb-4">
                    Didn't receive code?{" "}
                    <button
                      type="button"
                      className="text-blue-500 hover:underline"
                      onClick={resendOtp}
                      disabled={isLoading}
                    >
                      Resend
                    </button>
                  </div>
                  <button
                    type="button"
                    className={`flex items-center justify-center w-full py-3 px-4 rounded-lg text-white font-medium transition-all duration-300 ${isLoading
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600 active:bg-blue-700"
                      }`}
                    onClick={verifyOtp}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2
                          className="w-5 h-5 mr-2"
                          style={{ animation: "spin 1s linear infinite" }}
                        />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Confirm OTP
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {step === 3 && (
                <form
                  className="space-y-4"
                  style={{ animation: "fadeIn 0.3s ease-out forwards" }}
                  onSubmit={resetPassword}
                >
                  <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="password"
                      placeholder="New password"
                      className="pl-10 pr-4 py-3 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className="pl-10 pr-4 py-3 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className={`flex items-center justify-center w-full py-3 px-4 rounded-lg text-white font-medium transition-all duration-300 ${isLoading
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600 active:bg-blue-700"
                      }`}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2
                          className="w-5 h-5 mr-2"
                          style={{ animation: "spin 1s linear infinite" }}
                        />
                        Updating...
                      </>
                    ) : (
                      <>
                        Change password
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {step === 4 && (
                <div
                  className="text-center py-8"
                  style={{ animation: "fadeIn 0.3s ease-out forwards" }}
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-500 mb-4">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Password changed successfully!
                  </h3>
                  <p className="text-gray-500 mb-6">
                    You have successfully changed your password. Please login again with your new password.
                  </p>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center py-3 px-6 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-all duration-300"
                    onClick={goToLogin}
                  >
                    Login now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }
`}</style>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
}
