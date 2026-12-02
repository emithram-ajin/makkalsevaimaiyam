import React, { useState, useRef, useEffect } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { User, MapPin, Building2, Phone, Mail, Search, ArrowRight, Loader2, ChevronDown } from 'lucide-react';

const API_URL = import.meta.env.VITE_API;
const site_key = "6Lcxid0sAAAAAMyz05gh6ZOQTEm8KD2NJrqROnii";

// Custom Select Component
function CustomSelect({ label, icon: Icon, options, value, onChange, placeholder, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-2 relative" ref={dropdownRef}>
      <label className="flex items-center gap-2 text-sm font-bold text-gray-700 ml-1">
        <Icon className="w-4 h-4 text-[#5B7CFA]" />
        {label}
      </label>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-5 py-4 bg-[#F8FAFF] border-2 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
          isOpen ? 'border-[#5B7CFA] ring-4 ring-[#5B7CFA]/5' : (error ? 'border-red-100' : 'border-transparent')
        }`}
      >
        <span className={`font-medium ${value ? 'text-gray-900' : 'text-gray-400'}`}>
          {value || placeholder}
        </span>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#5B7CFA]' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute z-[100] w-full mt-2 bg-white rounded-2xl shadow-2xl border border-blue-50 overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="max-h-60 overflow-y-auto hide-scrollbar">
            {options.map((option) => (
              <div
                key={option}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`px-5 py-4 hover:bg-blue-50 cursor-pointer transition-colors font-medium text-sm ${
                  value === option ? 'bg-blue-50 text-[#5B7CFA] font-bold' : 'text-gray-600'
                }`}
              >
                {option}
              </div>
            ))}
          </div>
        </div>
      )}
      {error && <p className="text-xs text-red-500 font-bold ml-1">{error}</p>}
    </div>
  );
}

function Registration() {
  const initialFormData = {
    name: '',
    place: '',
    localBody: '',
    district: '',
    mobile: '',
    email: '',
    heardFrom: '',
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [captchaStatus, setCaptchaStatus] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const recaptchaRef = useRef();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleCustomSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required.";
    if (!formData.place.trim()) newErrors.place = "Place/Location is required.";
    if (!formData.localBody) newErrors.localBody = "Please select a local body.";
    if (!formData.district) newErrors.district = "Please select a district.";
    if (!formData.mobile) newErrors.mobile = "Mobile number is required.";
    else if (!/^\d{10}$/.test(formData.mobile)) newErrors.mobile = "Enter a valid 10-digit mobile number.";
    if (!formData.email) newErrors.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Enter a valid email address.";
    if (!formData.heardFrom) newErrors.heardFrom = "Please select an option.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCaptchaChange = (token) => {
    if (token) {
      setCaptchaStatus(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!captchaStatus) {
      toast.error("Please complete the CAPTCHA");
      return;
    }

    if (validate()) {
      setIsSubmitting(true);
      try {
        const requestBody = {
          name: formData.name,
          location: {
            state: "Tamil Nadu",
            district: formData.district,
            place: formData.place,
          },
          mobile: formData.mobile,
          email: formData.email,
          source: formData.heardFrom,
        };

        const response = await fetch(`${API_URL}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        });

        const result = await response.json();

        if (response.ok) {
          toast.success("Registration submitted successfully!");
          setFormData(initialFormData);
          setErrors({});
          setCaptchaStatus(false);
          if (recaptchaRef.current) {
            recaptchaRef.current.reset();
          }
        } else {
          toast.error(result.message || "Registration failed");
        }
      } catch (error) {
        toast.error("Something went wrong. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const districts = [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri",
    "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur",
    "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris",
    "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga",
    "Tenkasi", "Thanjavur", "Theni", "Thiruvallur", "Thiruvarur", "Thoothukudi",
    "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvannamalai",
    "Vellore", "Viluppuram", "Virudhunagar"
  ];

  return (
    <div className="min-h-screen bg-[#F5F8FF] py-12 px-4 sm:px-6 lg:px-8 font-roboto">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-black gradient-text mb-3">
            Franchise Registration
          </h2>
          <p className="text-gray-500 font-medium">
            Join the Makkal Sevai Maiyam network and start your own digital business today.
          </p>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-blue-100/50 overflow-hidden border border-blue-50">
          <div className="p-8 sm:p-12">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-700 ml-1">
                    <User className="w-4 h-4 text-[#5B7CFA]" />
                    Full Name
                  </label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    type="text"
                    className={`w-full px-5 py-4 bg-[#F8FAFF] border-2 rounded-2xl focus:ring-4 focus:outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400 ${errors.name ? 'border-red-100 focus:ring-red-50/50' : 'border-transparent focus:border-[#5B7CFA]/20 focus:ring-[#5B7CFA]/5'}`}
                    placeholder="Enter your full name"
                  />
                  {errors.name && <p className="text-xs text-red-500 font-bold ml-1">{errors.name}</p>}
                </div>

                {/* Place */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-700 ml-1">
                    <MapPin className="w-4 h-4 text-[#5B7CFA]" />
                    Place
                  </label>
                  <input
                    name="place"
                    value={formData.place}
                    onChange={handleChange}
                    type="text"
                    className={`w-full px-5 py-4 bg-[#F8FAFF] border-2 rounded-2xl focus:ring-4 focus:outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400 ${errors.place ? 'border-red-100 focus:ring-red-50/50' : 'border-transparent focus:border-[#5B7CFA]/20 focus:ring-[#5B7CFA]/5'}`}
                    placeholder="Enter your location"
                  />
                  {errors.place && <p className="text-xs text-red-500 font-bold ml-1">{errors.place}</p>}
                </div>

                {/* Local Body Custom Select */}
                <CustomSelect
                  label="Local Body"
                  icon={Building2}
                  options={["Panchayath", "Municipality", "Corporation"]}
                  value={formData.localBody}
                  onChange={(val) => handleCustomSelectChange('localBody', val)}
                  placeholder="Select Local Body"
                  error={errors.localBody}
                />

                {/* District Custom Select */}
                <CustomSelect
                  label="District"
                  icon={MapPin}
                  options={districts}
                  value={formData.district}
                  onChange={(val) => handleCustomSelectChange('district', val)}
                  placeholder="Select District"
                  error={errors.district}
                />

                {/* Mobile */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-700 ml-1">
                    <Phone className="w-4 h-4 text-[#5B7CFA]" />
                    Mobile Number
                  </label>
                  <input
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    type="tel"
                    className={`w-full px-5 py-4 bg-[#F8FAFF] border-2 rounded-2xl focus:ring-4 focus:outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400 ${errors.mobile ? 'border-red-100 focus:ring-red-50/50' : 'border-transparent focus:border-[#5B7CFA]/20 focus:ring-[#5B7CFA]/5'}`}
                    placeholder="10-digit mobile number"
                  />
                  {errors.mobile && <p className="text-xs text-red-500 font-bold ml-1">{errors.mobile}</p>}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-700 ml-1">
                    <Mail className="w-4 h-4 text-[#5B7CFA]" />
                    Email Address
                  </label>
                  <input
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    type="email"
                    className={`w-full px-5 py-4 bg-[#F8FAFF] border-2 rounded-2xl focus:ring-4 focus:outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400 ${errors.email ? 'border-red-100 focus:ring-red-50/50' : 'border-transparent focus:border-[#5B7CFA]/20 focus:ring-[#5B7CFA]/5'}`}
                    placeholder="Enter your email"
                  />
                  {errors.email && <p className="text-xs text-red-500 font-bold ml-1">{errors.email}</p>}
                </div>

                {/* Centre Name (Disabled) */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-700 ml-1">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    Centre Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent rounded-2xl font-bold text-gray-400 cursor-not-allowed"
                    value="Makkal Sevai Maiyam CSP"
                    disabled
                  />
                </div>

                {/* Source Custom Select */}
                <CustomSelect
                  label="How did you hear about us?"
                  icon={Search}
                  options={["Facebook", "Newspaper", "Friends", "Google", "BDO", "BDM", "Others"]}
                  value={formData.heardFrom}
                  onChange={(val) => handleCustomSelectChange('heardFrom', val)}
                  placeholder="Select Option"
                  error={errors.heardFrom}
                />
              </div>

              {/* reCAPTCHA */}
              <div className="flex flex-col items-center justify-center pt-4 space-y-4">
                <div className="transform scale-90 sm:scale-100">
                  <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={site_key}
                    onChange={handleCaptchaChange}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={!captchaStatus || isSubmitting}
                  className={`w-full group relative flex items-center justify-center gap-3 py-5 rounded-[1.5rem] font-black text-lg transition-all duration-300 overflow-hidden ${
                    !captchaStatus || isSubmitting
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                      : "bg-[#5B7CFA] text-white hover:bg-[#4A6BE9] shadow-xl shadow-blue-200 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Submit Registration
                      <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
                {!captchaStatus && !isSubmitting && (
                  <p className="text-center text-xs font-bold text-gray-400 mt-4">
                    Please complete the CAPTCHA to enable submission
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        <p className="text-center text-gray-400 text-sm mt-8">
          By registering, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}

export default Registration;
