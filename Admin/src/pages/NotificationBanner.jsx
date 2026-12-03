import React, { useState } from "react";
import { RotateCw, Plus, X, Send } from "lucide-react";
import instance from '../api/axios.js'
import { toast } from "react-toastify";

function NotificationBanner() {
  const [messages, setMessages] = useState([""]); // start with one input
  const [selectedOptions, setSelectedOptions] = useState([]);

  const options = [
    { value: "all", label: "All Users" },
    { value: "pending", label: "Pending Renewal" },
    { value: "disabled", label: "Disabled Users" },
  ];

  // Add new input
  const handleAddInput = () => {
    setMessages([...messages, ""]);
  };

  // Remove input
  const handleRemoveInput = (index) => {
    const newMessages = messages.filter((_, i) => i !== index);
    setMessages(newMessages);
  };

  // Update input value
  const handleChange = (index, value) => {
    const newMessages = [...messages];
    newMessages[index] = value;
    setMessages(newMessages);
  };

  // Handle option select
  const handleSelect = (e) => {
    const value = e.target.value;
    if (value && !selectedOptions.includes(value)) {
      setSelectedOptions([...selectedOptions, value]);
    }
    e.target.value = ""; // reset dropdown
  };

  // Remove selected option
  const removeOption = (value) => {
    setSelectedOptions(selectedOptions.filter((opt) => opt !== value));
  };

  // Submit messages
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Backend expects a `message` string and `selectedOptions`.
      // Join multiple inputs into one message string so the server receives
      // the expected shape.
      const payload = { message: messages.filter(Boolean).join("\n"), selectedOptions };

      const res = await instance.post("/send", payload);

      if (res.data && res.data.success) {
        setMessages([""]); // reset messages
        setSelectedOptions([]); // reset filters
        toast.success("Notification sent to users");
      } else {
        toast.error("server error");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleRefresh = (e) => {
    setSelectedOptions([])
  }

  return (
    <div className="flex min-h-screen">
      <div className="flex-1 min-h-screen overflow-y-auto p-4 sm:p-6 bg-gray-100">
        <h1 className="text-xl sm:text-2xl font-bold mb-2">Send Notifications</h1>
        <p className="text-sm sm:text-base text-gray-600 mb-4">
          Welcome back! Here's what's happening with your platform.
        </p>

        {/* Dropdown and refresh button */}
        <div className="flex items-center gap-3 mb-4">
          <select onChange={handleSelect} className="p-2 border rounded-md text-sm sm:text-base">
            <option value="">Select</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button className="p-2 bg-[#593004] text-[#FFC107] rounded-md hover:bg-[#422303] cursor-pointer" onClick={handleRefresh}>
            <RotateCw size={18} />
          </button>
        </div>

        {/* Show selected options as tags */}
        <div className="flex flex-wrap gap-2 mb-6">
          {selectedOptions.map((opt) => {
            const label = options.find((o) => o.value === opt)?.label || opt;
            return (
              <span
                key={opt}
                className="flex items-center gap-1 bg-[#593004] text-[#FFC107] px-3 py-1 rounded-full text-sm font-medium"
              >
                {label}
                <button onClick={() => removeOption(opt)}>
                  <X size={14} />
                </button>
              </span>
            );
          })}
        </div>

        {/* Dynamic message inputs */}
        <div>
          <h2 className="text-base sm:text-lg font-semibold mb-3">Your Messages</h2>
          {messages.map((msg, index) => (
            <div
              key={index}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-3 bg-white p-2 rounded-lg shadow w-full sm:w-fit"
            >
              <input
                type="text"
                value={msg}
                onChange={(e) => handleChange(index, e.target.value)}
                placeholder={`Message ${index + 1}`}
                className="w-full sm:w-[450px] md:w-[450px] lg:w-[450px] p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#593004] text-sm sm:text-base"
              />
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start">
                {messages.length > 1 && (
                  <button
                    onClick={() => handleRemoveInput(index)}
                    className="p-2 text-red-500 hover:bg-red-100 rounded-full cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                )}
                {index === messages.length - 1 && (
                  <>
                    <button
                      onClick={handleAddInput}
                      className="p-2 bg-[#593004] text-[#FFC107] rounded-md hover:bg-[#422303] cursor-pointer"
                    >
                      <Plus size={18} />
                    </button>
                    <button
                      onClick={handleSubmit}
                      className="p-2 bg-[#593004] text-[#FFC107] rounded-md hover:bg-[#422303] cursor-pointer"
                    >
                      <Send size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default NotificationBanner;
