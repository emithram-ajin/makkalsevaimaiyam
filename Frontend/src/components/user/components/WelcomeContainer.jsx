import React, { useState, useEffect } from 'react';
import { CheckBadgeIcon } from '@heroicons/react/24/solid';
import api from "../api/axios";
import { Loading1 } from '../utils/Constants';
import { useNavigate } from "react-router-dom";
import { Gift, TriangleAlert, Settings, Bell, ArrowRight, Wifi } from "lucide-react";
import { toast } from 'react-toastify';

const WelcomeContainer = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState([]);
    const navigate = useNavigate();

    useEffect(() => { fetchUser(); }, []);

    const fetchUser = async () => {
        try {
            setLoading(true);
            const res = await api.get("/user/current-user");
            if (res.data.success) {
                setUser(res.data.user);
                setLoading(false);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "server error");
        }
    };

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const storedUserId = localStorage.getItem("userId");
                if (!storedUserId) return setNotifications([]);
                const res = await api.get(`/notification/notifications/${storedUserId}`);
                if (res.data.success) {
                    setNotifications(res.data.messages || []);
                } else {
                    setNotifications([]);
                }
            } catch (err) {
                toast.error(err.response?.data?.message || err.message);
                setNotifications([]);
            } finally {
                setLoading(false);
            }
        };
        fetchNotifications();
    }, []);

    const renderIcon = (type) => {
        if (!type) return <Settings className="w-5 h-5 text-white" />;
        const t = type.trim().toLowerCase();
        if (t === "promotion") return <Gift className="w-5 h-5 text-amber-300" />;
        if (t === "services" || t === "service" || t === "system") return <TriangleAlert className="w-5 h-5 text-red-300" />;
        return <Settings className="w-5 h-5 text-white" />;
    };

    const latestNotif = notifications.length > 0 ? notifications[notifications.length - 1] : null;

    return (
        <div className="px-15 pt-5 max-[1200px]:px-13 max-[1000px]:px-10 select-none">
            {loading ? (
                <Loading1 />
            ) : (
                <div className="relative overflow-hidden rounded-2xl" style={{ background: 'linear-gradient(135deg, #c8e8e6 0%, #a8d8d5 50%, #8ecfcc 100%)' }}>

                    {/* Decorative background circles */}
                    <div className="absolute top-[-60px] right-[-60px] w-[220px] h-[220px] rounded-full opacity-20" style={{ background: '#2FC0AB' }} />
                    <div className="absolute bottom-[-40px] left-[30%] w-[140px] h-[140px] rounded-full opacity-10" style={{ background: '#0e9488' }} />
                    <div className="absolute top-[20px] left-[-30px] w-[100px] h-[100px] rounded-full opacity-10" style={{ background: '#2FC0AB' }} />

                    <div className="relative z-10 p-8 max-[950px]:p-5 grid grid-cols-2 max-[1050px]:grid-cols-1 gap-8 place-items-center">

                        {/* Left — User Info */}
                        <div className="flex flex-col gap-6 w-full">

                            {/* Avatar + Name row */}
                            <div className="flex items-center gap-4">
                                <div className="relative flex-shrink-0">
                                    <div className="p-[3px] rounded-full" style={{ background: 'linear-gradient(135deg, #2FC0AB, #3695CB)' }}>
                                        <img
                                            className="w-[58px] h-[58px] max-sm:w-[48px] max-sm:h-[48px] rounded-full object-cover block"
                                            src={user?.profile_pic ?? "/fallbackprofile.jpg"}
                                            alt="profile"
                                        />
                                    </div>
                                    <CheckBadgeIcon className="absolute bottom-0 right-[-6px] w-6 h-6 text-blue-500" />
                                </div>

                                <div>
                                    <p className="text-sm font-medium" style={{ color: '#3a7d78' }}>Welcome back</p>
                                    <h1 className="font-bold text-2xl max-xl:text-xl text-gray-800 leading-tight">
                                        {user?.name ?? ""}
                                    </h1>
                                </div>
                            </div>

                            {/* Badges row */}
                            <div className="flex items-center gap-3 flex-wrap">
                                <div className="flex items-center gap-2 bg-white/70 backdrop-blur-sm py-1.5 px-4 rounded-full text-[12px] font-semibold text-gray-600 shadow-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />
                                    ID: {user?.centre_id ?? "undefined"}
                                </div>
                                <div className="flex items-center gap-2 py-1.5 px-4 rounded-full text-[12px] font-semibold text-white shadow-sm" style={{ background: 'linear-gradient(90deg, #34d399, #10b981)' }}>
                                    <Wifi size={11} />
                                    ACTIVE
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-[13px] leading-relaxed max-w-sm" style={{ color: '#3a7d78' }}>
                                Access all government services, utilities, and certificates from one secure platform — fast, reliable, and available 24/7.
                            </p>
                        </div>

                        {/* Right — Notification */}
                        <div className="flex flex-col gap-4 w-full">
                            {latestNotif ? (
                                <div
                                    className="relative overflow-hidden rounded-2xl p-5"
                                    style={{ background: 'linear-gradient(135deg, #1e8fa0, #2563eb)' }}
                                >
                                    {/* Inner decorative circle */}
                                    <div className="absolute top-[-20px] right-[-20px] w-[100px] h-[100px] rounded-full opacity-10 bg-white" />

                                    {/* Header row */}
                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
                                            {renderIcon(latestNotif.message?.notifitcationtype)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Bell size={11} className="text-white/60" />
                                                <span className="text-[11px] text-white/60 font-medium uppercase tracking-wider">Latest Notification</span>
                                            </div>
                                            <p className="font-bold text-white text-[15px] leading-snug">
                                                {latestNotif.message?.title || "New Notification"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Message */}
                                    <p className="mt-3 text-[13px] text-white/80 leading-relaxed pl-14">
                                        {latestNotif.message?.message}
                                    </p>

                                    {/* View button */}
                                    <div className="mt-4 pl-14">
                                        <button
                                            onClick={() => navigate("/user/notifications")}
                                            className="inline-flex items-center gap-2 text-[12px] font-semibold text-white py-2 px-5 rounded-full cursor-pointer transition-all duration-200 hover:gap-3"
                                            style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.25)' }}
                                        >
                                            View all
                                            <ArrowRight size={12} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl p-5 flex items-center gap-4" style={{ background: 'rgba(255,255,255,0.35)', border: '1px solid rgba(255,255,255,0.5)' }}>
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(47,192,171,0.15)' }}>
                                        <Bell size={18} style={{ color: '#2FC0AB' }} />
                                    </div>
                                    <p className="text-[13px] font-medium" style={{ color: '#3a7d78' }}>No new notifications</p>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default WelcomeContainer;