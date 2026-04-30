import React, { useState, useRef, useEffect } from "react";
import { Search, Bell, Settings, LogOut, X, Menu, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../user/api/axios";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function Navbar({ setSidebarOpen }) {
  const [search, setSearch] = useState("");
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [profilePic, setProfilePic] = useState(null);
  const navigate = useNavigate();

  const notificationRef = useRef(null);

  useEffect(() => {
    fetchUserData();
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await api.get("/user/current-user");
      if (res.data.success) {
        setProfilePic(res.data.user.profile_pic);
      }
    } catch (err) {
      console.error("Error fetching user data for navbar", err);
    }
  };

  const handleLogout = async () => {

    Swal.fire({
      title: "Logout",
      text: "Do you really want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "rgb(var(--brand-primary))",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, Logout",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("userId");
        localStorage.removeItem("role");
        toast.success("Logged out successfully");
        navigate("/login");

      }
    });
  };

  return (
    <nav className="bg-white px-3 sm:px-6 py-3 shadow-sm relative z-40">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* Mobile - Sidebar Toggle */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition text-gray-700 cursor-pointer flex-shrink-0"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>

          {/* Desktop Search */}
          <div className="hidden sm:flex items-center w-72 lg:w-80 xl:w-96 relative">
            <div className="relative w-full">
              <span className="absolute left-3 top-2.5 text-gray-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-200 pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-[#F6FAFD]"
              />
            </div>
          </div>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 flex-shrink-0">
        {/* New User Button Layout matching Admin */}
        <button
          className="bg-[rgb(var(--brand-primary))] text-white px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium hover:scale-105 transition-transform duration-300 whitespace-nowrap flex-shrink-0 cursor-pointer"
          onClick={() => navigate("/staff/newuser")}
        >
          <span className="hidden sm:inline">+ New User</span>
          <span className="sm:hidden inline-flex items-center gap-1">
            <Plus size={16} />
            New User
          </span>
        </button>

        {/* Bell Icon */}

        <button
          className="text-gray-600 relative p-1 flex-shrink-0 cursor-pointer hover:text-black transition-colors"
          onClick={() => setIsNotificationsOpen(true)}
        >
          <Bell size={20} />
          <span className="absolute -top-0 -right-0 bg-red-500 text-white text-[10px] px-1 py-0.5 rounded-full min-w-[16px] text-center">
            0
          </span>
        </button>

        {/* Settings Icon */}
        <button
          className="text-gray-600 hover:scale-110 transition-transform duration-300 p-1 flex-shrink-0 cursor-pointer hover:text-black"
          onClick={() => navigate("/staff/settings")}
        >
          <Settings size={20} />
        </button>

        {/* Profile Picture */}
        <div 
          className="flex-shrink-0 cursor-pointer hover:scale-110 transition-transform duration-300"
          onClick={() => navigate("/staff/changedp")}
        >
          <img
            src={profilePic || "/fallbackprofile.jpg"}
            alt="Profile"
            className="w-8 h-8 rounded-full border border-gray-200 object-cover shadow-sm"
          />
        </div>

        {/* Logout Icon */}
        <button
          onClick={handleLogout}

          className="text-red-500 hover:scale-110 transition-transform duration-300 p-1 flex-shrink-0 cursor-pointer"
        >
          <LogOut size={20} />
        </button>
      </div>
      </div>

      {/* Mobile Search */}
      <div className="sm:hidden mt-3">
        <div className="relative w-full">
          <span className="absolute left-3 top-2.5 text-gray-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-[#F6FAFD]"
          />
        </div>
      </div>

      {/* Notifications Dropdown */}
      {isNotificationsOpen && (
        <div className="fixed inset-0 flex items-start justify-end z-[60] p-4 sm:pr-8 sm:pt-16 pt-14">
          <div
            className="fixed inset-0 bg-black/20"
            onClick={() => setIsNotificationsOpen(false)}
          ></div>
          <div
            ref={notificationRef}
            className="w-full sm:w-96 max-w-md bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden relative z-10 animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h2 className="text-gray-700 font-medium">Notifications</h2>
              <button
                onClick={() => setIsNotificationsOpen(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-80 overflow-y-auto">
              <p className="text-center text-sm text-gray-400">No notifications</p>
            </div>
          </div>
        </div>
      )}

    </nav>
  );
}
