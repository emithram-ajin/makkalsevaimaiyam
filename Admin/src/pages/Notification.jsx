import React, { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faUpload, faRotateLeft, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import instance from "../api/axios";
import { Pencil, Trash2, X, Upload } from "lucide-react";

const Notification = () => {
  const [tags, setTags] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [notifitcationtype, setNotifitcationtype] = useState("notification");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [allMessages, setAllMessages] = useState([]);

  // EDIT MODAL STATES
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [editFile, setEditFile] = useState(null);

  const handleDivClick = () => fileInputRef.current.click();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(selectedFile.type)) {
      toast.info("Only JPG, JPEG, PNG, Webp files are allowed");
      return;
    }

    if (selectedFile.size > 1024 * 1024) {
      toast.warn("File size should not exceed 1MB");
      return;
    }

    setFile(selectedFile);
  };

  const options = ["All Users", "Pending Renewal", "Disabled Users"];

  const removeTag = (tag) => setTags(tags.filter((t) => t !== tag));

  const selectOption = (option) => {
    if (!tags.includes(option)) setTags([...tags, option]);
    setDropdownOpen(false);
  };

  const clearAll = () => setTags([]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // CREATE MESSAGE
  const handleSubmit = async () => {
    if (loading) return;
    setLoading(true);

    if (tags.length === 0) return toast.warn("Please select at least one category.");
    if (!title.trim()) return toast.warn("Title cannot be empty.");
    if (!message.trim()) return toast.warn("Message cannot be empty.");

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("message", message);
      formData.append("category", tags[0]);
      formData.append("notifitcationtype", notifitcationtype);
      if (file) formData.append("image", file);

      await instance.post("/notification/send-message", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Message sent successfully!");

      setTitle("");
      setMessage("");
      setTags([]);
      setFile(null);
      setNotifitcationtype("notification");

      fetchAllMessages();
    } catch {
      toast.error("Failed to send message.");
    } finally {
      setLoading(false);
    }
  };

  // FETCH ALL
  const fetchAllMessages = async () => {
    try {
      const res = await instance.get("/notification/all-messages", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.data.success) setAllMessages(res.data.messages);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchAllMessages();
  }, []);

  // OPEN EDIT MODAL
  const openEdit = (msg) => {
    setEditOpen(true);
    setEditData(msg);
    setEditFile(null);
  };

  // EDIT FILE CHANGE
  const handleEditFile = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    setEditFile(selected);
  };

  // SAVE EDIT
  const saveEdit = async () => {
    if (!editData) return;

    try {
      const formData = new FormData();
      formData.append("title", editData.title);
      formData.append("message", editData.message);
      formData.append("category", editData.category);
      formData.append("notifitcationtype", editData.notifitcationtype);
      if (editFile) formData.append("image", editFile);

      await instance.patch(`notification/edit-message/${editData._id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Message updated!");
      setEditOpen(false);
      fetchAllMessages();
    } catch {
      toast.error("Failed to update.");
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      await instance.delete(`/notification/delete-message/${id}`);
      toast.success("Message deleted!");
      fetchAllMessages();
    } catch {
      toast.error("Delete failed");
    }
  };

  const sortedMessages = [...allMessages].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  // Pagination logic
  const totalPages = Math.ceil(sortedMessages.length / perPage);
  const startIndex = (currentPage - 1) * perPage;
  const currentMessages = sortedMessages.slice(startIndex, startIndex + perPage);

  return (
    <div className="p-8 border-b border-gray-300">
      <h1 className="text-2xl font-bold">Send Notifications</h1>

      {/* CREATE FORM UI - UNCHANGED */}
      <div className="flex items-center gap-3 mb-4 relative">
        <div className="relative w-1/4" ref={dropdownRef}>
          <button
            className="w-full flex justify-between items-center border rounded-lg px-3 py-2 text-sm bg-[#F6FAFD]"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <span className="text-gray-400">
              {tags.length > 0 ? "Select more categories..." : "Select User Category"}
            </span>
            <FontAwesomeIcon icon={faChevronDown} size="sm" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 mt-2 w-full bg-white border rounded-lg shadow-lg z-10">
              {options.map((option) => (
                <div
                  key={option}
                  className={`px-4 py-2 text-sm cursor-pointer ${tags.includes(option)
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "hover:bg-gray-100"
                    }`}
                  onClick={() => !tags.includes(option) && selectOption(option)}
                >
                  {option}
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="p-1.5 border rounded-lg hover:bg-gray-100" onClick={clearAll}>
          <FontAwesomeIcon icon={faRotateLeft} size="sm" />
        </button>
      </div>

      {/* Tags */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {tags.map((tag) => (
          <div
            key={tag}
            className="flex items-center gap-2 bg-[rgb(var(--brand-primary))] text-white px-4 py-1 rounded-md text-sm"
          >
            {tag}
            <FontAwesomeIcon
              icon={faXmark}
              size="xs"
              className="cursor-pointer"
              onClick={() => removeTag(tag)}
            />
          </div>
        ))}
      </div>

      {/* Title */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <label className="block text-gray-700 font-medium mb-2">Message Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg p-3 bg-[#F6FAFD]"
            placeholder="Enter Title"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-2">Select Notification Type</label>
          <select
            value={notifitcationtype}
            onChange={(e) => setNotifitcationtype(e.target.value)}
            className="w-1/2 border rounded-lg p-3 bg-[#F6FAFD]"
          >
            <option value="notification">notification</option>
            <option value="Promotion">Promotion</option>
            <option value="system">system</option>
          </select>
        </div>
      </div>

      {/* Message + Upload */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-gray-700 font-medium mb-2">Your message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full h-50 border rounded-lg p-3 bg-[#F6FAFD]"
            placeholder="Enter Your Message"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-2">Upload Photo</label>
          <div
            className="w-full md:w-1/2 border-2 border-dashed h-50 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 cursor-pointer"
            onClick={handleDivClick}
          >
            {!file ? (
              <>
                <Upload className="w-12 h-12 mb-1 text-[#5B7CFA]" />
                <p className="text-sm">Click to upload or drag & drop</p>
              </>
            ) : (
              <div className="flex flex-col items-center">
                <img src={URL.createObjectURL(file)} className="mt-2 w-70 h-35 object-cover rounded" />
                <button
                  className="mt-1 text-red-500 text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    fileInputRef.current.value = "";
                  }}
                >
                  Remove
                </button>
              </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
          </div>
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-6 bg-[rgb(var(--brand-primary))] text-white px-6 py-3 rounded-lg"
      >
        Send message to users
      </button>


      {/* ------------------------- ALL MESSAGES ------------------------- */}

      <div className="mt-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">All Messages</h2>

          {/* Select per page */}
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border border-gray-400 rounded-lg px-2.5 py-1"
          >
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
          </select>
        </div>

        {/* TABLE */}
        <table className="w-full text-left border border-gray-300 rounded-lg overflow-hidden">
          <thead className="bg-[#5B7CFA] text-white">
            <tr>
              <th className="px-4 py-2">SL NO</th>
              <th className="px-4 py-2">Message</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>

          <tbody className="bg-gray-100">
            {currentMessages.map((msg, i) => (
              <tr key={msg._id} className="border-b border-gray-300">
                <td className="px-4 py-2">{startIndex +  i + 1}</td>

                <td className="px-4 py-2">
                  <div className="px-4 py-2 w-[350px] bg-gray-50 border border-gray-300 rounded text-sm text-gray-600">
                    {msg.title}
                  </div>
                </td>

                <td className="px-4 py-2">
                  {msg.notifitcationtype || "--"}
                </td>

                <td className="px-4 py-2 flex gap-2">
                  <button
                    onClick={() => openEdit(msg)}
                    className="p-2 bg-gray-50 hover:bg-gray-200 border border-gray-300 rounded text-gray-700"
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    onClick={() => deleteMessage(msg._id)}
                    className="p-2 bg-red-500 hover:bg-red-600 rounded text-white"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* PAGINATION CONTROLS */}
        {/* SMART PAGINATION */}
        <div className="flex items-center justify-center gap-2 mt-6">

          {/* Prev */}
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className={`w-8 h-8 flex items-center justify-center border rounded 
            ${currentPage === 1 ? "opacity-40" : "hover:bg-gray-100"}`}
          >
            &lt;
          </button>

          {/* Page 1 */}
          <button
            onClick={() => setCurrentPage(1)}
            className={`w-8 h-8 flex items-center justify-center border rounded 
            ${currentPage === 1 ? "bg-[#5B7CFA] text-white" : "hover:bg-gray-100"}`}
          >
            1
          </button>

          {/* Left Ellipsis */}
          {currentPage > 3 && <span className="px-2">…</span>}

          {/* Page Before Current */}
          {currentPage > 2 && (
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              className="w-8 h-8 flex items-center justify-center border rounded hover:bg-gray-100"
            >
              {currentPage - 1}
            </button>
          )}

          {/* Current Page */}
          {currentPage !== 1 && currentPage !== totalPages && (
            <button
              className="w-8 h-8 flex items-center justify-center border rounded bg-[#5B7CFA] text-white"
            >
              {currentPage}
            </button>
          )}

          {/* Page After Current */}
          {currentPage < totalPages - 1 && (
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              className="w-8 h-8 flex items-center justify-center border rounded hover:bg-gray-100"
            >
              {currentPage + 1}
            </button>
          )}

          {/* Right Ellipsis */}
          {currentPage < totalPages - 2 && <span className="px-2">…</span>}

          {/* Last Page */}
          {totalPages > 1 && (
            <button
              onClick={() => setCurrentPage(totalPages)}
              className={`w-8 h-8 flex items-center justify-center border rounded 
              ${currentPage === totalPages ? "bg-[#5B7CFA] text-white" : "hover:bg-gray-100"}`}
            >
              {totalPages}
            </button>
          )}

          {/* Next */}
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className={`w-8 h-8 flex items-center justify-center border rounded 
            ${currentPage === totalPages ? "opacity-40" : "hover:bg-gray-100"}`}
          >
            &gt;
          </button>
        </div>
      </div>

      {/* ------------------------- EDIT MODAL ------------------------- */}

      {editOpen && editData && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-[9999] p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl relative shadow-lg">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-black cursor-pointer"
              onClick={() => setEditOpen(false)}
            >
              <X />
            </button>

            <h2 className="text-xl font-bold mb-6">Edit Message</h2>

            {/*  TITLE + TYPE IN ONE ROW */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Title */}
              <div>
                <label className="block text-gray-700 mb-1">Title</label>
                <input
                  className="w-full border p-2 rounded"
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                />
              </div>

              {/* Notification Type */}
              <div>
                <label className="block text-gray-700 mb-1">Notification Type</label>
                <select
                  className="w-full border p-2 rounded"
                  value={editData.notificationType}
                  onChange={(e) =>
                    setEditData({ ...editData, notificationType: e.target.value })
                  }
                >
                  <option value="">Select Type</option>
                  <option value="notification">notification</option>
                  <option value="Promotion">Promotion</option>
                  <option value="system">system</option>
                </select>
              </div>
            </div>

            {/* Message */}
            <label className="block text-gray-700 mb-1">Message</label>
            <textarea
              rows={3}
              className="w-full border p-2 rounded mb-6"
              value={editData.message}
              onChange={(e) =>
                setEditData({ ...editData, message: e.target.value })
              }
            />

            {/* Hidden File Input */}
            <input
              type="file"
              id="editImageInput"
              className="hidden"
              onChange={handleEditFile}
            />

            {/* IMAGE SECTION - CLICKABLE */}
            <div className="flex justify-center mb-6">
              {editData.image ? (
                <img
                  src={editData.image}
                  onClick={() => document.getElementById("editImageInput").click()}
                  className="w-60 h-60 object-cover rounded-xl border shadow cursor-pointer hover:opacity-80 transition"
                  title="Click to upload new image"
                />
              ) : (
                <div
                  className="w-70 h-50 border-2 border-dashed border-gray-400 rounded-xl flex flex-col justify-center items-center text-gray-400 cursor-pointer hover:bg-gray-100 transition"
                  onClick={() => document.getElementById("editImageInput").click()}
                >
                  <Upload className="w-12 h-12 mb-1" />
                  <p className="text-xs">Upload Image</p>
                </div>
              )}
            </div>

            {/* Save */}
            <button
              onClick={saveEdit}
              className="bg-[rgb(var(--brand-primary))] text-white px-6 py-2 rounded-lg w-full"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notification;