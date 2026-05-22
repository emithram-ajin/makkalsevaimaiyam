import React, { useState, useEffect, useRef } from "react";
import instance from "../api/axios";
import { Edit, Trash2, ImageIcon, Upload, ExternalLink, Plus, X } from "lucide-react";
import { toast } from "react-toastify";
import Button from "../components/Button";

function ViewEditTools() {
  const [tools, setTools] = useState([]);
  const [selectedTool, setSelectedTool] = useState("");
  const [subtools, setSubtools] = useState([]);
  const [filteredSubtools, setFilteredSubtools] = useState([]);
  const [toollinks, setToolLinks] = useState([]);
  const [selectedSubtool, setSelectedSubtool] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Modal form states
  const [toolName, setToolName] = useState("");
  const [toolLink, setToolLink] = useState("");
  const [priority, setPriority] = useState("");
  const [file, setFile] = useState(null);
  const [loadingSubtools, setLoadingSubtools] = useState(true);
  const [loadingLinks, setLoadingLinks] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fileInputRef = useRef(null);

  // Fetch tools
  useEffect(() => {
    instance
      .get("/tools")
      .then((res) => {
        if (res.data.success) {
          setTools(res.data.data);
          if (res.data.data.length > 0) setSelectedTool(res.data.data[0]._id);
        }
      })
  }, []);

  // Fetch subtools
  useEffect(() => {
    setLoadingSubtools(true);
    instance
      .get("/subtools")
      .then((res) => {
        if (res.data.success) setSubtools(res.data.data);
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message))
      .finally(() => setLoadingSubtools(false));
  }, []);

  // Fetch tool links
  useEffect(() => {
    setLoadingLinks(true);
    instance
      .get("/toollinks")
      .then((res) => {
        if (res.data.success) setToolLinks(res.data.data);
      })
      .catch((err) => { toast.error(err.response?.data?.message || err.message); })
      .finally(() => setLoadingLinks(false));
  }, []);

  useEffect(() => {
    if (selectedTool) {
      const filtered = subtools.filter(
        (st) => st.tool === selectedTool || st.tool?._id === selectedTool
      );
      setFilteredSubtools(filtered);

      // Automatically select the first subtool if exists
      if (filtered.length > 0) {
        setSelectedSubtool(filtered[0]._id);
      } else {
        setSelectedSubtool("");
      }
    } else {
      setFilteredSubtools([]);
      setSelectedSubtool("");
    }
  }, [selectedTool, subtools]);


  // Filter links based on selected subtool
  const filteredLinks = selectedSubtool
    ? toollinks.filter((link) => {
      if (!link.subtool) return false;
      const subtoolId =
        typeof link.subtool === "string" ? link.subtool : link.subtool._id;
      return String(subtoolId) === String(selectedSubtool);
    })
    : [];

  // File upload handlers
  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  // Save new tool link
  const handleSave = async () => {
    if (!toolName || !toolLink || !selectedSubtool) {
      toast.warn("Please fill all required fields");
      return;
    }

    const formData = new FormData();
    formData.append("name", toolName);
    formData.append("link", toolLink);
    formData.append("priority", priority);
    formData.append("subtool", selectedSubtool);
    if (file) formData.append("image", file);

    setSaveLoading(true);
    try {
      let res;
      if (isEditMode && editingId) {
        res = await instance.put(`/toollinks/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await instance.post("/toollinks", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      if (res.data.success) {
        toast.success(
          isEditMode
            ? "Tool link updated successfully!"
            : "Tool link saved successfully!"
        );

        setShowModal(false);
        setToolName("");
        setToolLink("");
        setPriority("");
        setFile(null);
        setSelectedTool("");
        setSelectedSubtool("");
        setIsEditMode(false);
        setEditingId(null);

        // refresh links list (replace or add)
        if (isEditMode) {
          setToolLinks((prev) =>
            prev.map((link) =>
              link._id === res.data.data._id ? res.data.data : link
            )
          );
        } else {
          setToolLinks((prev) => [...prev, res.data.data]);
        }
      }
    } catch (err) {
      toast.error("sever error");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDelete = (id) => {
    toast.info(({ closeToast }) => (
      <div>
        <span>Delete this tool link?</span>
        <div className="flex gap-2 mt-2">
          <button
            className="bg-red-500 text-white px-2 py-1 rounded text-sm cursor-pointer"
            onClick={async () => {
              setDeleteLoading(true);
              try {
                const res = await instance.delete(`/toollinks/${id}`);
                if (res.data.success) {
                  setToolLinks((prev) => prev.filter((link) => link._id !== id));
                  toast.success("Tool link deleted successfully");
                }
              } catch {
                toast.error("Failed to delete tool link");
              } finally {
                setDeleteLoading(false);
              }
              closeToast();
            }}
          >
            Yes
          </button>
          <button
            className="bg-gray-300 px-2 py-1 rounded text-sm cursor-pointer"
            onClick={closeToast}
          >
            No
          </button>
        </div>
      </div>
    ), { autoClose: false });
  };

  const handleEdit = (tool) => {
    setToolName(tool.name);
    setToolLink(tool.link);
    setPriority(tool.priority || "");
    setSelectedSubtool(
      typeof tool.subtool === "string" ? tool.subtool : tool.subtool?._id
    );
    setSelectedTool(
      typeof tool.subtool?.tool === "string"
        ? tool.subtool.tool
        : tool.subtool?.tool?._id
    );
    setFile(null);

    setEditingId(tool._id);
    setIsEditMode(true);
    setShowModal(true);
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-gray-50/30">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 tracking-tight">Tools Directory</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">
            Manage and organize all your external tool links in one place.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[rgb(var(--brand-primary))] hover:bg-[rgb(var(--brand-primary-hover))] transition-all duration-300 shadow-md hover:shadow-lg text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
        >
          <Plus size={18} strokeWidth={2.5} />
          Add New Tool
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 transform transition-all animate-fadeIn">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[rgb(var(--brand-primary))] to-[rgb(var(--brand-primary-hover))] text-white px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <h2 className="text-lg font-semibold tracking-wide">
                {isEditMode ? "Update Tool Information" : "Add a New Tool"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-white/80 hover:text-white transition-colors cursor-pointer p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Tool Name</label>
                <input
                  type="text"
                  placeholder="e.g. Image Resizer"
                  value={toolName}
                  onChange={(e) => setToolName(e.target.value)}
                  className="border border-gray-200 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-[rgb(var(--brand-primary))]/30 focus:border-[rgb(var(--brand-primary))] transition-all outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Tool Icon</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={handleButtonClick}
                  className="border border-gray-200 border-dashed rounded-xl px-4 py-3 text-gray-600 flex items-center justify-center gap-2 w-full hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                  <Upload size={18} className="text-[rgb(var(--brand-primary))] group-hover:scale-110 transition-transform" />
                  <span className="font-medium text-sm">{file ? file.name : "Upload a logo image (PNG/JPG)"}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Target URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/tool"
                  value={toolLink}
                  onChange={(e) => setToolLink(e.target.value)}
                  className="border border-gray-200 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-[rgb(var(--brand-primary))]/30 focus:border-[rgb(var(--brand-primary))] transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Priority Order</label>
                  <input
                    type="number"
                    placeholder="e.g. 1"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="border border-gray-200 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-[rgb(var(--brand-primary))]/30 focus:border-[rgb(var(--brand-primary))] transition-all outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Category</label>
                  <select
                    className="border border-gray-200 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-[rgb(var(--brand-primary))]/30 focus:border-[rgb(var(--brand-primary))] transition-all outline-none bg-white cursor-pointer"
                    value={selectedTool}
                    onChange={(e) => setSelectedTool(e.target.value)}
                  >
                    <option value="">Select Category</option>
                    {tools.map((tool) => (
                      <option key={tool._id} value={tool._id}>
                        {tool.categoryname}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Sub-Category</label>
                <select
                  className="border border-gray-200 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-[rgb(var(--brand-primary))]/30 focus:border-[rgb(var(--brand-primary))] transition-all outline-none bg-white cursor-pointer"
                  value={selectedSubtool}
                  onChange={(e) => setSelectedSubtool(e.target.value)}
                >
                  <option value="">Select Sub Category</option>
                  {filteredSubtools.map((sub) => (
                    <option key={sub._id} value={sub._id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 px-6 pb-6 pt-2">
              <button
                className="px-5 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <Button
                className="bg-[rgb(var(--brand-primary))] hover:bg-[rgb(var(--brand-primary-hover))] shadow-md text-white px-6 py-2.5 rounded-xl font-medium transition-all"
                onClick={handleSave}
                loading={saveLoading}
              >
                {isEditMode ? "Save Changes" : "Create Tool"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Controls */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-8">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          {/* Tool category dropdown */}
          <div className="w-full md:w-72">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Filter by Category
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm font-medium text-gray-800 focus:border-[rgb(var(--brand-primary))] focus:ring-2 focus:ring-[rgb(var(--brand-primary))]/20 transition-all outline-none cursor-pointer"
                value={selectedTool}
                onChange={(e) => setSelectedTool(e.target.value)}
              >
                {tools.map((tool) => (
                  <option key={tool._id} value={tool._id}>
                    {tool.categoryname}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          {/* Subtools Pills */}
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Sub-Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {loadingSubtools ? (
                <div className="animate-pulse flex gap-2">
                  <div className="h-10 w-24 bg-gray-200 rounded-xl"></div>
                  <div className="h-10 w-32 bg-gray-200 rounded-xl"></div>
                </div>
              ) : filteredSubtools.length > 0 ? (
                filteredSubtools.map((sub) => (
                  <button
                    key={sub._id}
                    onClick={() => setSelectedSubtool(sub._id)}
                    className={`px-4 py-2 text-sm font-medium rounded-xl transition-all duration-300 cursor-pointer ${
                      selectedSubtool === sub._id
                        ? "bg-[rgb(var(--brand-primary))] text-white shadow-md shadow-[rgb(var(--brand-primary))]/20 scale-[1.02]"
                        : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                    }`}
                  >
                    {sub.name}
                  </button>
                ))
              ) : (
                <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-400 text-sm border border-gray-100 border-dashed">
                  No sub-categories available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tool Links Grid */}
      <div className="mt-4">
        {loadingLinks ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse bg-white rounded-2xl h-56 border border-gray-100"></div>
            ))}
          </div>
        ) : selectedSubtool ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredLinks.length > 0 ? (
              filteredLinks.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 transform hover:-translate-y-1 group relative"
                >
                  {/* Icon Area */}
                  <div className="h-32 bg-gradient-to-br from-teal-50/50 to-[rgb(var(--brand-primary))]/10 flex justify-center items-center p-4 relative group-hover:from-teal-100/50 group-hover:to-[rgb(var(--brand-primary))]/20 transition-colors duration-500">
                    {item.image?.contentType && item.image?.data ? (
                      <img
                        src={`data:${item.image.contentType};base64,${item.image.data}`}
                        alt={item.name}
                        className="w-16 h-16 object-contain filter drop-shadow-sm group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <ImageIcon className="w-16 h-16 text-[rgb(var(--brand-primary))] opacity-40 group-hover:scale-110 transition-transform duration-300" strokeWidth={1.5} />
                    )}
                    
                    {/* External Link Overlay */}
                    <a 
                      href={item.link.startsWith('http') ? item.link : `https://${item.link}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow-sm text-gray-500 hover:text-[rgb(var(--brand-primary))] hover:bg-white opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0"
                      title="Open Tool"
                    >
                      <ExternalLink size={14} strokeWidth={2.5} />
                    </a>
                  </div>

                  {/* Title Area */}
                  <div className="p-4 flex-grow flex items-center justify-center border-t border-gray-50 bg-white">
                    <h3 className="text-gray-800 text-sm font-bold text-center line-clamp-2 leading-snug">
                      {item.name || "Unnamed Tool"}
                    </h3>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 border-t border-gray-100 divide-x divide-gray-100 bg-gray-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex justify-center items-center gap-1.5 py-3 text-xs font-semibold text-gray-500 hover:text-[rgb(var(--brand-primary))] hover:bg-[rgb(var(--brand-primary))]/5 transition-colors cursor-pointer"
                    >
                      <Edit size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="flex justify-center items-center gap-1.5 py-3 text-xs font-semibold text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-100 border-dashed">
                <div className="bg-gray-50 p-4 rounded-full mb-3">
                  <ImageIcon className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-500 font-medium">No tools found in this category</p>
                <p className="text-gray-400 text-sm mt-1">Click "Add New Tool" to create one.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="py-16 flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-100">
             <div className="bg-teal-50 p-4 rounded-full mb-4">
                <svg className="w-8 h-8 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
             </div>
            <p className="text-gray-500 font-medium">Select a sub-category above to view tools</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewEditTools;
