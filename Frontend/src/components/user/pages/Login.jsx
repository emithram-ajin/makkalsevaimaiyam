import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import api from "../api/axios";
import { IoMdHome } from "react-icons/io";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login() {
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
            if (agreementSigned === "false") {
                navigate("/agreement", { replace: true });
            } else {
                // user already signed agreement
                if (packageName === "digimitram") {
                    if (trainingScheduled === "false")
                        navigate("/schedule-training", { replace: true });
                    else navigate("/user", { replace: true });
                } else if (packageName === "digimitram" || packageName === "digimitram") {
                    if (trainingScheduled === "false")
                        navigate("/schedule-training", { replace: true });
                    else navigate("/", { replace: true });
                }
            }
        } else if (role?.toLowerCase() === "trainer") {
            navigate("/trainer/dashboard", { replace: true });
        } else if (role?.toLowerCase() === "staff") {
            navigate("/staff/dashboard", { replace: true });
        }
    }, [navigate]);


    const login = async (mobile, password) => {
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
                    if (!agreementSigned) {
                        navigate("/agreement", { replace: true });
                    } else {
                        if (packageName === "digimitram") {
                            if (!trainingScheduled)
                                navigate("/schedule-training", { replace: true });
                            else navigate("/user", { replace: true });
                        } else if (
                            packageName === "digimitram" ||
                            packageName === "digigramam"
                        ) {
                            if (!trainingScheduled)
                                navigate("/schedule-training", { replace: true });
                            else navigate("/login", { replace: true });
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
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        login(phone, password);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br bg-[#F3FFFF]">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="p-8 w-full max-w-md">
                <button
                    type="button"
                    className="flex items-center justify-center py-2 px-6 bg-[#25C1A3] hover:bg-[#16947b] text-white font-semibold rounded-lg shadow-lg transition duration-300 mb-6 mx-auto cursor-pointer"
                    onClick={() => navigate("/")}
                >
                    <IoMdHome className="inline-block mr-2 text-2xl" />
                    Home
                </button>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Login ID"
                        className="w-full px-4 py-3 border border-gray-300 focus:ring-1 focus:ring-[#25C1A3] focus:outline-none"
                        required
                    />
                    <div className="relative">
                        <input
                            type={visible ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full px-4 py-3 border border-gray-300 focus:ring-1 focus:ring-[#25C1A3] focus:outline-none pr-10"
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

                    <button
                        type="submit"
                        className="w-full py-3 bg-[#25C1A3] hover:bg-[#16947b] text-white font-semibold rounded-xl shadow-lg transition duration-300 cursor-pointer"
                    >
                        Sign In
                    </button>
                </form>

                <p className="mt-10 px-11 font-semibold text-sm text-[#c5ced1]">
                    Copyright © 2026 | ESTA Enterprises Pvt. Ltd
                </p>
            </div>
        </div>
    );
}
