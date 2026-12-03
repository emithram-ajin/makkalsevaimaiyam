import React, { useState, useEffect } from "react";
import {
  ArrowLeftRight,
  LayoutDashboard,
  Users,
  MapPin,
  X,
  Camera,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeParent, setActiveParent] = useState("Dashboard");

  const navigate = useNavigate();
  const location = useLocation();

  // Sync active state with route
  useEffect(() => {
    const path = location.pathname;
    if (path.includes("dashboard")) {
      setActiveParent("Dashboard");
    } else if (path.includes("users")) {
      setActiveParent("User Management");
    } else if (path.includes("location")) {
      setActiveParent("Users location");
    } else if (path.includes("changedp")) {
      setActiveParent("Change DP");
    }
  }, [location]);

  const activeMainClass = "bg-[#FFC107] text-[#593004] font-semibold rounded-sm";

  const isDesktop = () => window.matchMedia?.("(min-width: 768px)")?.matches;

  const closeIfMobile = () => {
    if (!isDesktop()) setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          className="md:hidden fixed inset-0 bg-black/40 z-[60] cursor-pointer"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <div
        className={`${collapsed ? "w-16" : "w-64"} fixed inset-y-0 left-0 z-[70] md:z-auto md:static min-h-screen bg-[#593004] text-white flex flex-col transition-all duration-300 select-none overflow-y-auto hide-scrollbar border-r border-[#FFC107]/20 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#FFC107]/25">
        {!collapsed && <span className="text-xl font-bold whitespace-nowrap text-[#FFC107]">Staff Portal</span>}
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="md:hidden p-2 rounded hover:bg-gray-800 transition cursor-pointer text-gray-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:inline-flex p-2 rounded hover:bg-gray-800 transition cursor-pointer text-gray-400 hover:text-white"
        >
          <ArrowLeftRight size={20} />
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-2 space-y-2">
        {/* Dashboard */}
        <div
          onClick={() => {
            setActiveParent("Dashboard");
            navigate("/staff/dashboard");
            closeIfMobile();
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 hover:bg-gray-800 rounded transition ${
            activeParent === "Dashboard" ? activeMainClass : "text-gray-400"
          }`}
        >
          <LayoutDashboard size={18} />
          {!collapsed && "Dashboard"}
        </div>

        {/* User Management */}
        <div
          onClick={() => {
            setActiveParent("User Management");
            navigate("/staff/users");
            closeIfMobile();
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-gray-800 transition ${
            activeParent === "User Management" ? activeMainClass : "text-gray-400"
          }`}
        >
          <Users size={18} />
          {!collapsed && "User Management"}
        </div>

        {/* Users location */}
        <div
          onClick={() => {
            setActiveParent("Users location");
            navigate("/staff/location");
            closeIfMobile();
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-gray-800 transition ${
            activeParent === "Users location" ? activeMainClass : "text-gray-400"
          }`}
        >
          <MapPin size={18} />
          {!collapsed && "Users location"}
        </div>

        {/* Change DP */}
        <div
          onClick={() => {
            setActiveParent("Change DP");
            navigate("/staff/changedp");
            closeIfMobile();
          }}
          className={`cursor-pointer flex items-center gap-2 p-2 rounded hover:bg-gray-800 transition ${
            activeParent === "Change DP" ? activeMainClass : "text-gray-400"
          }`}
        >
          <Camera size={18} />
          {!collapsed && "Change DP"}
        </div>

      </nav>
    </div>
    </>
  );
};

export default Sidebar;
