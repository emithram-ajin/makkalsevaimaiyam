import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

function ToolsModal({ isOpen, onClose, categoryData }) {
  const [activeSubcategory, setActiveSubcategory] = useState(null);

  useEffect(() => {
    if (isOpen && categoryData?.subcategories?.length > 0) {
      setActiveSubcategory(categoryData.subcategories[0].name);
    }
  }, [isOpen, categoryData]);

  if (!isOpen || !categoryData) return null;

  const activeSubcategoryData = categoryData.subcategories?.find(
    (sub) => sub.name === activeSubcategory
  );

  return (
    <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex items-center justify-center z-[200]">
      <div className="bg-white rounded-lg w-[900px] max-h-[600px] overflow-hidden">
        {/* Modal Header */}
        <div className="relative flex items-center justify-center p-6 border-b border-[#593004]/20 bg-[#593004]">
          <h2 className="text-2xl font-bold text-[#FFC107]">
            {categoryData.category}
          </h2>
          <button
            onClick={onClose}
            className="absolute right-6 text-[#FFC107] hover:text-white cursor-pointer"
          >
            <X size={24} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex h-[500px]">
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Description */}
            <div className="mb-6">
              <p className="text-sm text-[#593004] leading-relaxed text-center">
                {categoryData.description}
              </p>
            </div>

            {/* Subcategory Buttons */}
            {activeSubcategory && (
              <div className="mb-6">
                <div className="flex flex-wrap gap-2 justify-center">
                  {categoryData.subcategories?.map((sub) => (
                    <button
                      key={sub.name}
                      onClick={() => setActiveSubcategory(sub.name)}
                      className={`px-4 py-2 text-sm rounded-full border transition-colors cursor-pointer ${activeSubcategory === sub.name
                          ? "bg-[#593004] text-[#FFC107] border-[#593004]"
                          : "bg-[#FDF8F2] text-[#593004] border-[#F3E5AB] hover:bg-amber-100"
                        }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tools Grid */}
            {activeSubcategoryData && (
              <div className="grid grid-cols-5 gap-4 ml-15">
                {activeSubcategoryData.tools.map((tool, index) => (
                  <div key={index} className="text-center">
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block group"
                    >
                      <div className="w-16 h-16 mx-auto mb-2 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center bg-white">
                        {tool.image ? (
                          <img
                            src={tool.image}
                            alt={tool.title}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <img
                            src={`${import.meta.env.VITE_API}/api/tools/${categoryData._id}/icon`} 
                            alt={categoryData.categoryname}
                            className="w-8 h-8 object-contain flex-shrink-0"
                          />
                        )}
                      </div>
                      <p className="text-xs text-gray-700 group-hover:text-[#593004] font-medium">
                        {tool.title}
                      </p>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ToolsModal;
