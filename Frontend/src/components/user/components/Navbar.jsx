import React, { useState, useEffect } from "react";
import { Bell, Settings, Home, Menu, X, LogOut } from "lucide-react";
import instance from "../api/axios";
import { useNavigate, NavLink, Link } from "react-router-dom";
import { TfiAnnouncement } from "react-icons/tfi";
import Downloadform from "../pages/Downloadform";
import Posters from "../pages/Posters";
import Receipt from "../pages/Reciepts";
import PopupModal from "./PopupModal";
import Userprofile from "../pages/UserProfile";
import { Confirm1 } from "../utils/Constants";
import { toast } from "react-toastify";

export default function Navbar() {
    const [profilepic, setProfilepic] = useState(""); // store URL string
    const [imgLoaded, setImgLoaded] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [openModal, setOpenModal] = useState(null);
    const fallback = "/fallbackprofile.jpg";
    const [unreadCount, setUnreadCount] = useState(0);
    const userId = localStorage.getItem("userId");


    const navigate = useNavigate();

    const handleLogout = async () => {
        const ok = await Confirm1({
            title: "Logout",
            message: "Do you really want to logout?",
            confirmText: "Yes, Logout",
        });

        if (ok) {
            // Clear all user-related localStorage items
            localStorage.removeItem("accessToken");
            localStorage.removeItem("userId");
            localStorage.removeItem("role");
            localStorage.removeItem("agreementSigned");
            localStorage.removeItem("packageName");
            localStorage.removeItem("trainingScheduled");


            setTimeout(() => {
                navigate("/");
            }, 500);
        }
    };


    useEffect(() => {
        const fetchProfilePic = async () => {
            try {
                const response = await instance.get(`/user/current-user`);
                setProfilepic(response.data.user.profile_pic);

            } catch (err) {
                setProfilepic("");
                console.log(err);

            }
        };
        fetchProfilePic();
    }, []);

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };
    useEffect(() => {
        instance
            .get("/scroll")
            .then((res) => {
                const data = res.data.data

                const sortedmessage = data.sort((a, b) => {
                    return (a.priority || 999) - (b.priority || 999)
                })
                setMessages(sortedmessage)

            })
            .catch((err) => toast.error(err.response?.data?.message || err.message));
    }, []);

    useEffect(() => {
        if (messages.length > 0) {
            const interval = setInterval(() => {
                setCurrentIndex((prev) => (prev + 1) % messages.length);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [messages]);

    useEffect(() => {
        const fetchNotifications = async () => {
            instance
                .get(`notification/count/${userId}`)
                .then((res) => {
                    if (res.data.success) {
                        setUnreadCount(res.data.count);
                    }
                })
                .catch((err) => {
                    toast.error(err.response?.data?.message || err.message);
                });
        };

        fetchNotifications();
    }, [userId]);

    return (
        <div className="relative select-none">
            <nav className="w-full flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 py-2 bg-[#593004] shadow-sm border-b border-[#FFC107]/25">
                {/* Logo Section */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    <Link to="/user" className="flex items-center gap-2.5">
                        <img
                            src="/makkalsevaimaiyamlogo.png"
                            alt="Makkal Sevai Maiyam Logo"
                            className="w-auto h-11 sm:h-12 md:h-14 object-contain"
                        />
                        <span className="font-extrabold text-sm sm:text-base md:text-lg tracking-tight text-[#FFC107] whitespace-nowrap hidden sm:inline">
                            Makkal Sevai Maiyam
                        </span>
                    </Link>
                </div>

                {/* Desktop/Tablet Middle Section - Show all buttons (768px and above) */}
                <div className="hidden md:flex items-center gap-3 lg:gap-5 flex-grow justify-center">
                    <a onClick={() => { navigate("") }} className="inline-block">
                        <Home className="w-6 h-6 text-[#FFC107] cursor-pointer" />
                    </a>
                    <a
                        href="https://makkalsevaimaiyam.online/"
                        target="_blank"
                        className="px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-white/10 text-[#FFC107] border border-[#FFC107]/40 hover:bg-[#FFC107] hover:text-[#593004]">
                        Courses
                    </a>

                    <button
                        className="px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-white/10 text-[#FFC107] border border-[#FFC107]/40 hover:bg-[#FFC107] hover:text-[#593004]"
                        onClick={() => setOpenModal({ component: <Downloadform /> })}
                    >
                        Forms
                    </button>


                    <button
                        className="px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-white/10 text-[#FFC107] border border-[#FFC107]/40 hover:bg-[#FFC107] hover:text-[#593004]"
                        onClick={() => setOpenModal({ component: <Posters />, size: "lg" })}
                    >
                        Posters
                    </button>

                    <button
                        className="px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-white/10 text-[#FFC107] border border-[#FFC107]/40 hover:bg-[#FFC107] hover:text-[#593004]"
                        onClick={() => setOpenModal({ component: <Receipt />, size: "ml" })}
                    >
                        Receipt
                    </button>
                </div>


                {/* Mobile Middle Section - Only Home Icon (below 768px) */}
                <div className="flex md:hidden items-center flex-grow justify-center">
                    <a href="/user" className="inline-block">
                        <Home className="w-6 h-6 text-[#FFC107] cursor-pointer" />
                    </a>
                </div>

                {/* Desktop/Tablet Right Section (768px and above) */}
                <div className="hidden md:flex items-center gap-6 lg:gap-8 flex-shrink-0  justify-center align-middle ">
                    <button onClick={() => { navigate("notifications") }} className="relative">
                        <Bell className="w-6 h-6 text-[#FFC107] cursor-pointer mt-1" />

                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold w-4 h-4 flex items-center justify-center rounded-full">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={handleLogout}
                    >
                        <LogOut className="w-5 h-5 text-red-500 cursor-pointer" />
                    </button>

                    {/* Profile Image */}
                    <div className="w-12 h-12 relative rounded-full border-3 border-[#FFC107]/70 overflow-hidden flex-shrink-0 cursor-pointer animate-flipWithDelay"
                        onClick={() => setOpenModal({ component: <Userprofile Click={() => setOpenModal(false)} /> })}
                    >
                        {!imgLoaded && (
                            <img
                                src={fallback}
                                alt="Fallback"
                                className="w-full h-full object-cover "
                            />
                        )}

                        {profilepic && (
                            <img
                                src={profilepic}
                                alt="Profile"
                                className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                                onLoad={() => setImgLoaded(true)}
                                onError={() => setImgLoaded(false)}
                            />
                        )}
                    </div>
                </div>

                <div className="flex md:hidden items-center gap-3 flex-shrink-0">
                    {/* Profile Image */}
                    <div
                        className="w-10 h-10 relative rounded-full border-3 border-[#FFC107]/70 overflow-hidden flex-shrink-0 animate-profilePulse cursor-pointer"
                        onClick={() =>
                            setOpenModal({
                                component: <Userprofile Click={() => setOpenModal(false)} />,
                            })
                        }
                    >{!imgLoaded && (
                        <img
                            src={fallback}
                            alt="Fallback"
                            className="w-full h-full object-cover"
                        />
                    )}

                        {profilepic && (
                            <img
                                src={profilepic}
                                alt="Profile"
                                className={`w-full h-full object-cover transition-opacity duration-300
                                     ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                                onLoad={() => setImgLoaded(true)}
                                onError={() => setImgLoaded(false)}
                            />
                        )}
                    </div>

                    {/* Dropdown Toggle Button */}
                    <button
                        onClick={toggleDropdown}
                        className="p-1 text-[#FFC107] hover:text-white transition-colors cursor-pointer"
                        aria-label="Menu"
                    >
                        {isDropdownOpen ? (
                            <X className="w-6 h-6" />
                        ) : (
                            <Menu className="w-6 h-6" />
                        )}
                    </button>
                </div>
            </nav>

            {/* Mobile Dropdown Menu (below 768px only) */}
            {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 bg-[#FCFDFF] shadow-lg border-t border-gray-100 z-50 md:hidden">
                    <div className="px-4 py-3 space-y-3">
                        <div className="flex items-center justify-end gap-4">
                            {/* Notifications */}
                            <div onClick={() => {
                                setIsDropdownOpen(false);
                                navigate("notifications")
                            }}
                                className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                                <Bell className="w-5 h-5 text-gray-500" />
                            </div>

                            {/* Logout */}
                            <button onClick={handleLogout} className="p-2 hover:bg-gray-50 rounded-lg">
                                <LogOut className="w-5 h-5 text-red-500 cursor-pointer" />
                            </button>
                        </div>

                        {/* Download Forms Button */}
                        <button className="w-full border border-[#593004] text-[#593004] px-2 py-1 rounded-md hover:bg-[#593004] hover:text-[#FFC107] transition font-semibold bg-[#FDF8F2] text-md cursor-pointer"
                            onClick={() => {
                                setIsDropdownOpen(false);
                                setTimeout(() => {
                                    setOpenModal({ component: <Downloadform /> });
                                }, 150);
                            }}
                        >
                            Download Forms
                        </button>

                        {/* Posters Button */}
                        <button className="w-full border border-[#593004] text-[#593004] px-2 py-1 rounded-md hover:bg-[#593004] hover:text-[#FFC107] transition font-semibold bg-[#FDF8F2] text-md cursor-pointer"
                            onClick={() => {
                                setIsDropdownOpen(false);
                                setTimeout(() => {
                                    setOpenModal({ component: <Posters /> });
                                }, 150);
                            }}
                        >
                            Posters
                        </button>
                        <button
                            className="w-full px-4 py-1 rounded-md transition text-md font-semibold cursor-pointer whitespace-nowrap bg-[#FDF8F2] text-[#593004] border-2 border-[#593004]/30 hover:bg-[#593004] hover:text-[#FFC107] "
                            onClick={() => {
                                setIsDropdownOpen(false);
                                setTimeout(() => {
                                    setOpenModal({ component: <Receipt /> });
                                }, 150);
                            }}
                        >
                            Receipt
                        </button>
                        <button
                            className="w-full border border-[#593004] text-[#593004] px-2 py-1 rounded-md hover:bg-[#593004] hover:text-[#FFC107] transition font-semibold bg-[#FDF8F2] text-md cursor-pointer"
                            onClick={() => {
                                window.open("https://course.eservicetraining.com/web/login", "_blank");
                            }}
                        >
                            Courses
                        </button>
                    </div>
                </div>
            )}
            <div className="w-full flex items-center justify-between py-3 bg-[#593004] shadow-sm border-t border-[#FFC107]/20">
                <span className="flex items-center gap-2 bg-[#FFC107] font-semibold text-lg text-[#593004] pl-4 pr-2 rounded-r-full">
                    <TfiAnnouncement className="text-2xl " />
                    <span className="pl-2 pr-1">Latest Updates</span>
                </span>

                <div className="flex-1 overflow-hidden">
                    {messages && messages.length > 0 && (
                        <div className="marquee-content">

                            {(() => {
                                const lastTwo = messages.slice(-2).map((m) => m._id);

                                return [...messages, ...messages].map((msg, i) => {
                                    const mal = /[\u0D00-\u0D7F]/.test(msg.message);

                                    // Detect URL
                                    const urlMatch = msg.message.match(/https?:\/\/[^\s]+/);
                                    const url = urlMatch ? urlMatch[0] : null;

                                    // Split message text
                                    const parts = url ? msg.message.split(url) : [msg.message];

                                    return (
                                        <span
                                            key={i}
                                            className="text-white text-lg cursor-pointer"
                                            style={{ fontFamily: mal ? "Anek Malayalam" : "inherit" }}
                                            onClick={() => url && window.open(url, "_blank")}
                                        >
                                            {/* NEW badge for last TWO messages (in BOTH original + duplicate) */}
                                            {lastTwo.includes(msg._id) && (
                                                <span className="blink-new mr-2">NEW</span>
                                            )}

                                            {/* Before URL */}
                                            {parts[0]}

                                            {/* URL */}
                                            {url && <span className="underline text-white">{url}</span>}

                                            {/* After URL */}
                                            {parts[1]}

                                            <span className="mx-6 text-white text-xl">•</span>
                                        </span>
                                    );
                                });
                            })()}
                        </div>
                    )}
                </div>
            </div>
            {/* Modal at the VERY END of the component */}
            <PopupModal
                isOpen={!!openModal}
                onClose={() => setOpenModal(null)}
                size={openModal?.size || "md"}
            >
                {openModal?.component}
            </PopupModal>
        </div>
    );
}
