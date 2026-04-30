import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import api from '../api/axios';
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login() {
    const navigate = useNavigate();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);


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
        try {
            const res = await api.post(
                `/auth/login`,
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
                }else{
                    toast.warn("You are not a Admin");
                }
            } else {
                throw new Error(data.message || "Login failed");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br bg-white ">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="bg-white/90 backdrop-blur-md p-8 rounded-2xl shadow-2xl w-full max-w-md">
                {/* Header */}
                <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">
                    Welcome Back 
                </h2>
                <p className="text-gray-500 text-center mb-8">
                    Login with your phone number and password
                </p>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Phone Input */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Enter your phone number"
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-[#25C1A3] focus:outline-none"
                            required
                        />
                    </div>

                    {/* Password Input */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={visible ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-1 focus:ring-[#25C1A3] focus:outline-none"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setVisible((prev) => !prev)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
                            >
                                {visible ? <FaEye /> : <FaEyeSlash />}
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full py-3 bg-[#25C1A3] hover:bg-[#16947b] text-white font-semibold rounded-xl shadow-lg transition duration-300 cursor-pointer"
                    >
                        Login
                    </button>
                    <a href="/forgotpassword" className="text-blue-600 hover:underline">forgot password?</a>
                </form>
            </div>
        </div>
    );
}

