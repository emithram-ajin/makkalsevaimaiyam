import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import instance from "../api/axios";
import { toast } from "react-toastify";
import { Loader2, ArrowLeft, Smartphone, KeyRound, Lock } from "lucide-react";

export default function ForgotPasswordFlow() {
  const navigate = useNavigate();
  const [step, setStep] = useState("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [timer, setTimer] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Countdown effect
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const requestOtp = async () => {
    setLoading(true);
    try {
      const res = await instance.post("/auth/forgot-password", {
        mobile,
      });

      setMessage(res.data.message);
      setStep("otp");
      setTimer(60); // 60 seconds countdown
    } catch (err) {
      toast.error(err.response?.data?.message || "Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const verifyOtp = async () => {
    setLoading(true);
    try {
      const res = await instance.post("/auth/verify-otp", {
        mobile,
        otp,
      });

      setMessage(res.data.message);
      setStep("reset");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  // Reset Password
  const resetPassword = async () => {
    setLoading(true);
    try {
      const res = await instance.post("/auth/reset-password", {
        mobile,
        newPassword,
      });

      setMessage(res.data.message);
      toast.success("Password reset successful. Please log in with your new password.");
      setStep("mobile");
      navigate("/");

    } catch (err) {
      toast.error(err.response?.data?.message || "Error resetting password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-3xl opacity-50"></div>

      <div className="w-full max-w-md px-4 relative z-10">
        <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-[0_20px_50px_rgba(8_112_184_0.1)] border border-gray-100">
          
          {/* Back to Login */}
          <button 
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[#5B7CFA] transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Login
          </button>

          {/* Header */}
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              {step === "mobile" && "Forgot Password"}
              {step === "otp" && "Verification"}
              {step === "reset" && "New Password"}
            </h2>
            <p className="text-gray-500 mt-2 font-medium">
              {step === "mobile" && "Enter your mobile number to receive an OTP"}
              {step === "otp" && "Please enter the 6-digit code sent to your phone"}
              {step === "reset" && "Set a strong password for your account"}
            </p>
          </div>

          {/* Form Content */}
          <div className="space-y-6">
            {step === "mobile" && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="9998887766"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full px-11 py-3.5 rounded-2xl border border-gray-200 focus:border-[#5B7CFA] focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all duration-200 bg-gray-50/50 hover:bg-white"
                      required
                    />
                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                </div>
                <button
                  onClick={requestOtp}
                  disabled={loading || !mobile}
                  className="w-full py-4 bg-[#5B7CFA] hover:bg-blue-600 text-white font-bold rounded-2xl shadow-[0_10px_20px_rgba(91,124,250,0.3)] hover:shadow-[0_15px_25px_rgba(91,124,250,0.4)] transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 cursor-pointer flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : "Send OTP"}
                </button>
              </>
            )}

            {step === "otp" && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                    Verification Code
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full px-11 py-3.5 rounded-2xl border border-gray-200 focus:border-[#5B7CFA] focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all duration-200 bg-gray-50/50 hover:bg-white text-center tracking-widest font-bold"
                      required
                    />
                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                </div>

                <button
                  onClick={verifyOtp}
                  disabled={loading || !otp}
                  className="w-full py-4 bg-[#5B7CFA] hover:bg-blue-600 text-white font-bold rounded-2xl shadow-[0_10px_20px_rgba(91,124,250,0.3)] hover:shadow-[0_15px_25px_rgba(91,124,250,0.4)] transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 cursor-pointer flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : "Verify OTP"}
                </button>

                <div className="text-center">
                  {timer > 0 ? (
                    <p className="text-sm text-gray-500">
                      Resend code in <span className="font-bold text-[#5B7CFA]">{timer}s</span>
                    </p>
                  ) : (
                    <button
                      onClick={requestOtp}
                      className="text-sm font-bold text-[#5B7CFA] hover:text-blue-700 transition-colors cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </>
            )}

            {step === "reset" && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-11 py-3.5 rounded-2xl border border-gray-200 focus:border-[#5B7CFA] focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all duration-200 bg-gray-50/50 hover:bg-white"
                      required
                    />
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                </div>
                <button
                  onClick={resetPassword}
                  disabled={loading || !newPassword}
                  className="w-full py-4 bg-[#5B7CFA] hover:bg-blue-600 text-white font-bold rounded-2xl shadow-[0_10px_20px_rgba(91,124,250,0.3)] hover:shadow-[0_15px_25px_rgba(91,124,250,0.4)] transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 cursor-pointer flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Resetting...</span>
                    </>
                  ) : "Reset Password"}
                </button>
              </>
            )}
          </div>

          <div className="mt-10 pt-8 border-t border-gray-50 text-center">
            <p className="text-gray-400 text-xs">
              &copy; {new Date().getFullYear()} Makkal Sevai Maiyam. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

