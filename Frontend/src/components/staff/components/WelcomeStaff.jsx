import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from "../../user/api/axios";
import { Loading1 } from '../../user/utils/Constants';
import { toast } from 'react-toastify';
import { Star, Clock, Gift, X, Pencil } from 'lucide-react';

const WelcomeStaff = () => {
    const [staffData, setStaffData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showCongrats, setShowCongrats] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStaffData();
    }, []);

    const fetchStaffData = async () => {
        try {
            setLoading(true);
            const userId = localStorage.getItem("userId");
            if (!userId) {
                toast.error("User ID not found. Please login again.");
                return;
            }
            const res = await api.get(`/staff/get/${userId}`);
            if (res.data.success) {
                setStaffData(res.data.staff);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Error fetching staff data");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Loading1 />;

    const user = staffData?.user;
    const designation = staffData?.designation;
    const staffId = staffData?.staffId;

    const formatLastLogin = (date) => {
        if (!date) return "First login";

        const d = new Date(date);
        const now = new Date();

        const isToday = d.toDateString() === now.toDateString();

        const time = d.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        return isToday
            ? `Today, ${time}`
            : `${d.toLocaleDateString()} , ${time}`;
    };


    const getDepartment = (designationName) => {
        if (!designationName) return "N/A";

        const name = designationName.toLowerCase();

        if (
            name.includes("bdo") ||
            name.includes("bdm") ||
            name.includes("customer relation executive")
        ) {
            return "Sales";
        }

        if (name.includes("telecalling")) {
            return "Telecalling";
        }

        return "Other";
    };

    return (
        <div className='w-full px-4 py-4 md:p-4'>
            <div className="p-6 md:p-10 rounded-[30px] shadow-lg text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1bb096 0%, #139981 50%, #0c826c 100%)' }}>
                {/* Decorative background circles */}
                <div className="absolute top-[-60px] right-[-60px] w-[220px] h-[220px] rounded-full opacity-20" style={{ background: '#2FC0AB' }} />
                <div className="absolute bottom-[-40px] left-[30%] w-[140px] h-[140px] rounded-full opacity-10" style={{ background: '#0e9488' }} />
                <div className="absolute top-[20px] left-[-30px] w-[100px] h-[100px] rounded-full opacity-10" style={{ background: '#2FC0AB' }} />

                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">

                    {/* Left Section: Profile & Details */}
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                        {/* Profile Section */}
                        <div className="flex flex-col items-center gap-3">
                            <div className="relative">
                                <div 
                                    className='bg-white/20 p-1.5 rounded-full backdrop-blur-sm shadow-inner'
                                >
                                    <img
                                        className='w-28 h-28 md:w-36 md:h-36 object-cover rounded-full border-4 border-white shadow-xl'
                                        src={user?.profile_pic || "/fallbackprofile.jpg"}
                                        alt="profile"
                                    />
                                </div>
                                {/* Pencil Edit Button */}
                                <button 
                                    onClick={() => navigate("/staff/changedp")}
                                    className="absolute bottom-1 right-1 md:bottom-2 md:right-2 bg-white text-[#1bb096] p-2 md:p-2.5 rounded-full shadow-lg hover:scale-110 transition-transform duration-200 cursor-pointer border-2 border-[#1bb096]"
                                    aria-label="Edit profile picture"
                                >
                                    <Pencil className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                </button>
                            </div>
                            <div className="flex gap-1">
                                {[1, 2, 3, 4].map((i) => (
                                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                ))}
                                <Star className="w-4 h-4 text-yellow-400" />
                            </div>
                        </div>

                        {/* Info Section */}
                        <div className="flex flex-col gap-4 text-center md:text-left">
                            <div>
                                <h1 className='font-bold text-3xl md:text-4xl mb-3 tracking-tight'>
                                    Welcome, {user?.name?.split(' ')[0] || "Staff Member"}
                                </h1>
                                <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-6">
                                    <span className='bg-[#a3e635] text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm'>
                                        {user?.status || "ACTIVE"}
                                    </span>
                                    <span className='bg-white text-gray-700 px-4 py-1 rounded-full text-xs font-semibold flex items-center gap-2 shadow-sm'>
                                        <Clock className="w-3.5 h-3.5" />
                                        Last login: {formatLastLogin(staffData?.lastLogin)}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-1.5 text-sm md:text-base opacity-95">
                                <p className='font-medium flex items-center justify-center md:justify-start gap-2'>
                                    <span className="font-bold opacity-80 min-w-[110px]">Employee ID:</span>
                                    <span>{staffId || "ESTA2025010"}</span>
                                </p>
                                <p className='font-medium flex items-center justify-center md:justify-start gap-2'>
                                    <span className="font-bold opacity-80 min-w-[110px]">Designation:</span>
                                    <span>{designation?.name || "Business Development Manager"}</span>
                                </p>
                                <p className='font-medium flex items-center justify-center md:justify-start gap-2'>
                                    <span className="font-bold opacity-80 min-w-[110px]">Department:</span>
                                    <span>{getDepartment(designation?.name)}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Section: Congratulations Card */}
                    {showCongrats && (
                        <div className="w-full lg:w-[450px] bg-[#2494c6]/80 backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 relative group transition-all hover:bg-[#2494c6]/90 shadow-xl">
                            <button
                                onClick={() => setShowCongrats(false)}
                                className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-white/80" />
                            </button>

                            <div className="flex gap-5">
                                <div className="flex-shrink-0">
                                    <div className="bg-white/20 p-4 rounded-2xl">
                                        <Gift className="w-8 h-8 text-white" />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-xl md:text-2xl font-bold">Congratulations {user?.name?.split(' ')[0]}!</h3>
                                    <p className="text-sm md:text-base leading-relaxed opacity-95">
                                        You've achieved <span className="font-bold text-white underline underline-offset-4">₹30,00,000</span> in sales this month. Keep up the great work!
                                        <br />
                                        <span className="mt-2 block">Kudos <span className="font-bold">{user?.name?.split(' ')[0]}</span> 👏</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WelcomeStaff;
