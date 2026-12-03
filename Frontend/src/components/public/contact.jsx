import React, { useState, useRef, useEffect } from "react";
import Breadcrumbs from "./Breadcrumbs";
import ReCAPTCHA from "react-google-recaptcha";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";

const API_URL = import.meta.env.VITE_API;

function Contact({ isSection = false }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
    recaptchaToken: null,
  });

  const siteKey = "6Lcxid0sAAAAAMyz05gh6ZOQTEm8KD2NJrqROnii";
  const recaptchaRef = useRef(null);


  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.phone.trim().replace(/[\s\-\(\)\+]/g, ""))) {
      newErrors.phone = "Please enter a valid 10-digit phone number";
    }
    if (!formData.message.trim()) newErrors.message = "Message is required";
    return newErrors;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!formData.recaptchaToken) {
      toast.error("Please complete the reCAPTCHA.");
      return;
    }
    
    setIsSubmitting(true);
    sendFormData(formData.recaptchaToken);
  };

  const sendFormData = async (token) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          mobile: formData.phone.trim(),
          remark: formData.message.trim(),
          email: "",
          source: "Contact Form",
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Message delivery failed");

      toast.success(result.message || "Message sent successfully!");
      setFormData({ name: "", phone: "", message: "", recaptchaToken: null });
      if (recaptchaRef.current) recaptchaRef.current.reset();
      setErrors({});
    } catch (error) {
      toast.error(error.message || "Network error or server unavailable");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecaptchaChange = (token) => {
    setFormData((prev) => ({
      ...prev,
      recaptchaToken: token,
    }));
  };

  return (
    <div className={`bg-white ${!isSection ? "min-h-screen" : "h-auto"}`}>
      <ToastContainer position="top-right" autoClose={3000} />
      
      {!isSection && (
        <div className="py-4 px-4 md:px-12 border-b border-gray-100">
          <Breadcrumbs />
        </div>
      )}

      <section className="bg-gradient-to-br from-[#593004] to-[#3B1F02] py-16 px-4 md:px-12 relative overflow-hidden">
        {/* Background blobs for depth */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#FFC107]/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-[250px] h-[250px] bg-[#FFC107]/10 rounded-full blur-3xl -ml-24 -mb-24"></div>

        <div className="max-w-7xl mx-auto text-center mb-12 relative z-10">
          <h1 className="text-3xl md:text-5xl font-black text-[#FFC107] mb-4">Get In Touch</h1>
          <p className="text-amber-100 text-base md:text-lg max-w-2xl mx-auto font-medium opacity-90">
            Have questions? We're here to help. Reach out to us and we'll respond as soon as possible.
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_0.8fr] gap-12 items-start relative z-10">
          {/* Left Side: Contact Info */}
          <div className="text-left space-y-10 lg:pr-12">
            <h2 className="text-xl md:text-2xl font-bold text-[#FFC107] mb-6">Contact Information</h2>
            
            <div className="space-y-6">
              {[
                { icon: Phone, title: "Phone", content: ["+91 70257 47777", "+91 90488 53222"] },
                { icon: Mail, title: "Email", content: ["makkalsevaimaiyam.official@gmail.com"] },
                { icon: MapPin, title: "Address", content: ["Tamil Nadu Head Office", "Chennai, Tamil Nadu"] },
                { icon: Clock, title: "Business Hours", content: ["Mon - Sat: 9:00 AM - 6:00 PM", "Sunday: Closed"] }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-5 group">
                  <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center flex-shrink-0 group-hover:bg-white/20 transition-all border border-[#FFC107]/25">
                    <item.icon className="text-[#FFC107] w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-[#FFC107] font-bold text-sm mb-1 opacity-90">{item.title}</h3>
                    {item.content.map((line, i) => (
                      <p key={i} className="text-white font-bold text-sm md:text-base leading-relaxed">{line}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-[#FFC107]/20 flex items-start gap-4 max-w-md">
              <div className="w-2.5 h-2.5 bg-[#FFC107] rounded-full mt-1.5 animate-pulse shadow-[0_0_15px_rgba(255,193,7,0.6)]"></div>
              <div>
                <h4 className="text-[#FFC107] font-bold text-base mb-0.5">We respond within 24 hours</h4>
                <p className="text-amber-100/80 text-xs font-medium leading-relaxed">
                  Our dedicated support team is committed to providing quick and helpful responses to all inquiries.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Form */}
          <div className="bg-white p-8 rounded-[2rem] shadow-2xl relative">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Send us a Message</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 px-1">Your Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Name"
                  className={`w-full px-5 py-3 bg-[#FDF8F2] border-none rounded-xl focus:ring-2 font-medium text-gray-900 placeholder:text-gray-400 transition-all text-sm ${errors.name ? 'ring-2 ring-red-400' : 'focus:ring-[#593004]'}`}
                />
                {errors.name && <p className="text-[10px] text-red-500 font-bold mt-1 px-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 px-1">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone"
                  className={`w-full px-5 py-3 bg-[#FDF8F2] border-none rounded-xl focus:ring-2 font-medium text-gray-900 placeholder:text-gray-400 transition-all text-sm ${errors.phone ? 'ring-2 ring-red-400' : 'focus:ring-[#593004]'}`}
                />
                {errors.phone && <p className="text-[10px] text-red-500 font-bold mt-1 px-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 px-1">Message</label>
                <textarea
                  name="message"
                  rows="3"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="How can we help you?"
                  className={`w-full px-5 py-3 bg-[#FDF8F2] border-none rounded-xl focus:ring-2 font-medium text-gray-900 placeholder:text-gray-400 transition-all resize-none text-sm ${errors.message ? 'ring-2 ring-red-400' : 'focus:ring-[#593004]'}`}
                ></textarea>
                {errors.message && <p className="text-[10px] text-red-500 font-bold mt-1 px-1">{errors.message}</p>}
              </div>

              <div className="flex justify-center py-2">
                <div className="transform scale-90 md:scale-100 origin-center">
                  <ReCAPTCHA
                    sitekey={siteKey}
                    onChange={handleRecaptchaChange}
                    ref={recaptchaRef}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3.5 rounded-2xl font-black text-lg shadow-xl transition-all flex items-center justify-center gap-3 cursor-pointer ${
                  isSubmitting
                    ? "bg-gray-300 text-white shadow-none cursor-not-allowed"
                    : "bg-[#593004] text-[#FFC107] hover:bg-[#422303] hover:scale-[1.02] active:scale-[0.98]"
                }`}
              >
                {isSubmitting ? "Sending..." : "Send Message"}
                {!isSubmitting && <Send className="w-5 h-5" />}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Contact;
