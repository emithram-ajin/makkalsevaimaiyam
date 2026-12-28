import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import api from "../api/axios";
import { IoMdHome } from "react-icons/io";
import { FaEye, FaEyeSlash } from "react-icons/fa";

// Temporary 2-day bypass for first-time agreement, OTP & training redirects.
// Set to false to re-enable onboarding checks.
const SKIP_ONBOARDING_CHECKS = true;

export default function Login() {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        const role = localStorage.getItem("role");
        const agreementSigned = localStorage.getItem("agreementSigned");
        const packageName = localStorage.getItem("packageName");
        const trainingScheduled = localStorage.getItem("trainingScheduled");

        if (token && role === "user") {
            if (SKIP_ONBOARDING_CHECKS) {
                navigate("/user", { replace: true });
            } else if (agreementSigned === "false") {
                navigate("/agreement", { replace: true });
            } else {
                // user already signed agreement
                if (trainingScheduled === "false") {
                    navigate("/schedule-training", { replace: true });
                } else {
                    navigate("/user", { replace: true });
                }
            }
} else if (role?.toLowerCase() === "trainer") {
    navigate("/trainer/dashboard", { replace: true });
} else if (role?.toLowerCase() === "staff") {
    navigate("/staff/dashboard", { replace: true });
}
    }, [navigate]);


const login = async (mobile, password) => {
    setLoading(true);
    try {
        const res = await api.post("/auth/login", { mobile, password });
        const data = res.data;

        if (data.success) {
            toast.success("Login Success");

            const { user, role } = data;
            // Use optional chaining for fields that might not exist for staff
            const agreementSigned = user?.agreementSigned;
            const trainingScheduled = user?.trainingScheduled;
            const packageName = user?.packageName;

            // Save all in localStorage

            localStorage.setItem("accessToken", data.accessToken);
            localStorage.setItem("userId", user?._id || "");
            localStorage.setItem("role", role);
            localStorage.setItem("agreementSigned", agreementSigned !== undefined ? agreementSigned : "");
            localStorage.setItem("packageName", packageName?.toLowerCase() || "");
            localStorage.setItem("trainingScheduled", trainingScheduled !== undefined ? trainingScheduled : "");


            if (role === "user") {
                if (SKIP_ONBOARDING_CHECKS) {
                    navigate("/user", { replace: true });
                } else if (!agreementSigned) {
                    navigate("/agreement", { replace: true });
                } else {
                    if (!trainingScheduled) {
                        navigate("/schedule-training", { replace: true });
                    } else {
                        navigate("/user", { replace: true });
                    }
                }
            } else if (role?.toLowerCase() === "trainer") {
                navigate("/trainer/dashboard", { replace: true });
            }
                else if (role?.toLowerCase() === "staff") {
    navigate("/staff/dashboard", { replace: true });
}
            } else {
    throw new Error(data.message || "Login failed");
}
        } catch (err) {
    toast.error(err.response?.data?.message || err.message);
} finally {
    setLoading(false);
}
    };

const handleSubmit = (e) => {
    e.preventDefault();
    login(phone, password);
};

        return (
        <div className="h-screen relative flex items-center justify-center overflow-hidden bg-[#593004]">
            {/* Background Catchy Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#FFC107]/15 blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[#FFC107]/15 blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-amber-300/10 blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>

            <ToastContainer position="top-right" autoClose={3000} />

            <div className="relative z-10 w-full max-w-md px-6 flex flex-col justify-center h-full">
                {/* Logo & Header */}
                <div className="text-center mb-6">
                    <div
                        onClick={() => navigate("/")}
                        className="inline-block cursor-pointer transform hover:scale-105 transition-transform duration-300"
                    >
                        <img
                            src="/makkalsevaimaiyamlogo.png"
                            alt="Makkal Sevai Maiyam Logo"
                            className="h-20 md:h-24 w-auto mx-auto drop-shadow-xl"
                        />
                    </div>
                            <h2 className="mt-4 text-2xl font-extrabold text-[#FFC107] tracking-tight">
                                Welcome Back
                            </h2>
                            <p className="mt-1 text-amber-100/80 font-medium text-sm">
                                Log in to manage your digital business
                            </p>
                        </div>

                        {/* Login Card (Glassmorphism) */}
                        <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] p-6 md:p-8 shadow-2xl border border-[#FFC107]/30 relative group transition-all duration-500">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Login ID</label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                                        placeholder="Enter your ID"
                                        className="w-full px-4 py-3.5 bg-white/80 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#593004] focus:border-[#593004] focus:outline-none transition-all duration-300 shadow-sm placeholder:text-gray-400 text-sm"
                                        required
                                    />
                                </div>

                            <div className="space-y-1.5 relative">
                                <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wider">Password</label>
                                <div className="relative">
                                    <input
                                        type={visible ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3.5 bg-white/80 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#593004] focus:border-[#593004] focus:outline-none transition-all duration-300 shadow-sm placeholder:text-gray-400 text-sm"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setVisible((prev) => !prev)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#593004] transition-colors cursor-pointer"
                                    >
                                        {visible ? <FaEye size={18} /> : <FaEyeSlash size={18} />}
                                    </button>
                                </div>
                            </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3.5 bg-[#593004] hover:bg-[#422303] text-[#FFC107] font-bold rounded-xl shadow-lg transition-all duration-300 transform active:scale-[0.98] mt-2 flex items-center justify-center gap-2 group text-sm ${loading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Signing In...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </form>

                        {/* Quick Navigation */}
                        <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-center">
                            <button
                                onClick={() => navigate("/")}
                                className="text-[#593004] font-bold hover:text-[#422303] flex items-center gap-2 transition-colors text-sm cursor-pointer"
                            >
                                <IoMdHome size={20} />
                                Return to Homepage
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-[#FFC107]/80 font-semibold text-[10px] tracking-widest uppercase">
                            Copyright © 2026 | Makkal Sevai Maiyam
                        </p>
                    </div>
                </div>
            </div>
                    );
    }
