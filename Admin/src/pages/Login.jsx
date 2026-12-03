import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import api from '../api/axios';
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Loader2 } from "lucide-react";

export default function Login() {
    const navigate = useNavigate();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const passwordRef = useRef(null);


    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        if (token) {
            navigate("/admin"); // redirect
        }
    }, [navigate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        login(phone, password)

    };
    const login = async (mobile, password) => {
        setLoading(true);
        try {
            const res = await api.post(
                `/auth/admin-login`,
                { mobile, password },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = res.data;

            if (data.success) {
                if (data.role === "admin") {
                    toast.success("Login Success");
                    localStorage.setItem("accessToken", data.accessToken);
                    setTimeout(() => {
                        navigate("/admin")
                    }, 1500);
                } else {
                    toast.warn("You are not a Admin");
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

    return (
            <div className="min-h-screen flex items-center justify-center bg-[#593004] relative overflow-hidden">
                {/* Background decorative elements */}
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#FFC107]/15 rounded-full blur-3xl opacity-60"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#FFC107]/15 rounded-full blur-3xl opacity-60"></div>

                <ToastContainer position="top-right" autoClose={3000} />

                        <div className="w-full max-w-md px-4 relative z-10">
                            <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-2xl border border-[#FFC107]/30">
                                {/* Logo & Header */}
                                <div className="flex flex-col items-center mb-10">
                                    <div className="mb-6 p-3 bg-[#FDF8F2] rounded-2xl border border-[#FFC107]/30">
                                        <img
                                            src="/images/makkalsevaimaiyamlogo.png"
                                            alt="Makkal Sevai Maiyam"
                                            className="h-24 w-auto object-contain"
                                        />
                                    </div>
                                    <h2 className="text-3xl font-bold text-[#593004] text-center tracking-tight">
                                        Admin Portal
                                    </h2>
                                    <p className="text-gray-500 text-center mt-2 font-medium">
                                        Secure access to your dashboard
                                    </p>
                                </div>

                                    {/* Form */}
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {/* Phone Input */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                                                Phone Number
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    placeholder="Enter your phone number"
                                                    className="w-full px-4 py-3.5 rounded-2xl border border-gray-200 focus:border-[#593004] focus:ring-4 focus:ring-[#593004]/10 focus:outline-none transition-all duration-200 bg-gray-50/50 hover:bg-white"
                                                    required
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            passwordRef.current.focus();
                                                        }
                                                    }}
                                                />
                                            </div>
                                        </div>

                                                {/* Password Input */}
                                                <div>
                                                    <div className="flex justify-between items-center mb-2 ml-1">
                                                        <label className="text-sm font-semibold text-gray-700">
                                                            Password
                                                        </label>
                                                        <a href="/forgotpassword" className="text-xs font-semibold text-[#593004] hover:text-[#422303] transition-colors">
                                                            Forgot Password?
                                                        </a>
                                                    </div>
                                                    <div className="relative">
                                                        <input
                                                            type={visible ? "text" : "password"}
                                                            value={password}
                                                            onChange={(e) => setPassword(e.target.value)}
                                                            placeholder="••••••••"
                                                            className="w-full px-4 py-3.5 rounded-2xl border border-gray-200 focus:border-[#593004] focus:ring-4 focus:ring-[#593004]/10 focus:outline-none transition-all duration-200 bg-gray-50/50 hover:bg-white"
                                                            required
                                                            ref={passwordRef}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setVisible((prev) => !prev)}
                                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                                                        >
                                                            {visible ? <FaEye size={20} /> : <FaEyeSlash size={20} />}
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Submit Button */}
                                                <button
                                                    type="submit"
                                                    disabled={loading}
                                                    className={`w-full py-4 bg-[#593004] hover:bg-[#422303] text-[#FFC107] font-bold rounded-2xl shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 cursor-pointer flex items-center justify-center gap-3 ${loading ? 'opacity-80 cursor-not-allowed' : ''}`}
                                                >
                                                    {loading ? (
                                                        <>
                                                            <Loader2 className="w-5 h-5 animate-spin" />
                                                            <span>Signing in...</span>
                                                        </>
                                                    ) : (
                                                        "Sign In"
                                                    )}
                                                </button>
                                            </form>

                                            <div className="mt-8 pt-8 border-t border-gray-50 text-center">
                                                <p className="text-gray-400 text-xs">
                                                    &copy; {new Date().getFullYear()} Makkal Sevai Maiyam. All rights reserved.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                    );
}

