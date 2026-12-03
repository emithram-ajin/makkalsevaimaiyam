import React, { useState, useEffect } from "react";
import { ChevronLeft, Wrench } from "lucide-react";
import ToolsModal from "./ToolsModal";
import PopupModal from "./PopupModal";
import FranchiseReport from '../pages/FranchiseReport'
import Ratechart from "../pages/Ratechart";
import Historypage from "../pages/History";
import instance from "../api/axios";
import { ChartColumn, FileText, Headset, History } from "lucide-react";
import { toast } from "react-toastify";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [isShrink, setIsShrink] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [openModal, setOpenModal] = useState(null);

  const quickAccessItems = [
    { name: "Report", component: <FranchiseReport /> },
    { name: "Rate Chart", component: <Ratechart /> },
    { name: "History", component: <Historypage /> }

  ];

  const handleClick = (itemName) => {
    const item = quickAccessItems.find((i) => i.name === itemName);
    if (item) setOpenModal(item);
  };
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsOpen(false);
      } else {
        setIsOpen(true);
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);


  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await instance.get("/tools");

        // Get the raw array
        const raw = Array.isArray(res.data) ? res.data : res.data.data;

        // Sort by priority (assuming priority is a number, ascending)
        const sorted = raw.sort((a, b) => a.priority - b.priority);

        setCategories(sorted);

      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
        setCategories([]);
      }
    };

    fetchCategories();
  }, []);

  const handleCategoryClick = async (category) => {
    try {
      const res = await instance.get(`/tools/${category._id}/full`);
      setSelectedCategory(res.data.data);
      setIsModalOpen(true);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  return (
    <div className="select-none">
      {/* Toggle button when sidebar is CLOSED */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed top-39 left-3 z-[150] px-2 py-1 rounded-md bg-[#593004] text-[#FFC107] transition-all duration-300 border-1 border-[#FFC107] hover:bg-[#422303] ${
          isOpen ? "opacity-0 pointer-events-none translate-x-[-10px]" : "opacity-100 pointer-events-auto translate-x-0 cursor-pointer"
        }`}
      >
        <Wrench size={20} />
      </button>

      {/* Sidebar */}
      <div
        className={`${
          isOpen ? (isShrink ? "w-[60px]" : "w-[220px]") : "w-0"
        } min-h-screen flex flex-col transition-all duration-300 ease-in-out relative bg-[#593004] border-r border-[#FFC107]/20 overflow-hidden text-white`}
      >
        {/* Sidebar content wrapper */}
        <div
          className={`${
            isOpen ? "opacity-100" : "opacity-0"
          } transition-opacity duration-200 ${isOpen ? "delay-100" : "delay-0"} flex flex-col h-full`}
        >
          {/* Header with toggle button */}
          <div className="relative p-4 pb-0">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-2 p-2 rounded-l-md text-[#FFC107] hover:bg-white/10 transition-colors duration-200 cursor-pointer"
            >
              <ChevronLeft size={24} />
            </button>
          </div>

          {/* Sidebar content */}
          <div className="space-y-6 flex-1 overflow-y-auto px-4 pt-8">
            <div>
              <div className={`transition-all duration-300 ${isShrink ? "h-0 opacity-0 mb-0" : "h-auto opacity-100 mb-5"} overflow-hidden`}>
                <h2 className="text-[16px] font-semibold text-[#FFC107] whitespace-nowrap">ESSENTIAL TOOLS</h2>
              </div>

              <div className="flex flex-col space-y-2">
                {categories.map((categoryData) => (
                  <button
                    key={categoryData._id}
                    onClick={() => handleCategoryClick(categoryData)}
                    className="flex items-center space-x-2 w-full px-3 py-1.5 cursor-pointer text-[14px] font-semibold rounded-md border border-[#FFC107]/40 bg-white/10 text-amber-50 hover:bg-[#FFC107] hover:text-[#593004] transition-all duration-200 group"
                  >
                    <img
                      src={categoryData.icon ? `data:${categoryData.icon.contentType};base64,${categoryData.icon.data}` : "/default-icon.png"}
                      alt={categoryData.categoryname}
                      className="w-4 h-4 object-contain flex-shrink-0"
                    />
                    <span className={`transition-all duration-300 overflow-hidden ${isShrink ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
                      {categoryData.categoryname}
                    </span>
                    {isShrink && <span className="absolute left-1/2 transform -translate-x-1/2 text-xs">{categoryData.category[0]}</span>}
                  </button>
                ))}
              </div>
            </div>
            <hr className="border-[#FFC107]/25 mt-10" />

            <div>
              <div className={`transition-all duration-300 ${isShrink ? "h-0 opacity-0 mb-0" : "h-auto opacity-100 mb-5"} overflow-hidden`}>
                <h2 className="text-[16px] font-semibold text-[#FFC107] whitespace-nowrap">Quick Access</h2>
              </div>

              <div className="flex flex-col space-y-2">
                {[
                  { name: "Report", icon: <ChartColumn size={18} /> },
                  { name: "History", icon: <History size={18} /> },
                  { name: "Rate Chart", icon: <FileText size={18} /> },
                  { name: "Help Centre", icon: <Headset size={18} /> },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => handleClick(item.name)}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[14px] font-semibold rounded-md border border-[#FFC107]/40 bg-white/10 text-amber-50 hover:bg-[#FFC107] hover:text-[#593004] transition-all duration-200 relative cursor-pointer"
                  >
                    {item.icon}
                    <span className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${isShrink ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
                      {item.name}
                    </span>
                    {isShrink && <span className="absolute left-1/2 transform -translate-x-1/2 text-xs">{item.name[0]}</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-25 px-4">
            <hr className="border-[#FFC107]/25 mt-10" />
            <div className={`transition-all duration-300 ${isShrink ? "h-0 opacity-0 mb-0" : "h-auto opacity-100 mb-2"} overflow-hidden`}>
              <p className="text-[11px] text-amber-100/80 whitespace-nowrap">Need immediate assistance?</p>
            </div>
            <button className="w-full px-3 py-2 rounded-md bg-[#FFC107] text-[#593004] text-[13px] font-bold hover:bg-[#FFD54F] transition-all duration-200 relative cursor-pointer">
              <span className={`transition-all duration-300 ${isShrink ? "opacity-0" : "opacity-100"}`}>Contact Support</span>
            </button>
          </div>
        </div>
      </div>

      <ToolsModal isOpen={isModalOpen} onClose={closeModal} categoryData={selectedCategory} />
      <PopupModal isOpen={!!openModal} onClose={() => setOpenModal(null)}>
        {openModal?.component}
      </PopupModal>
    </div>
  );
}

export default Sidebar;