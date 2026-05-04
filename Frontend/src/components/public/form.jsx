import React, { useState, useEffect, useRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const API_URL = import.meta.env.VITE_API



const Formpage = () => {

  const [images, setImages] = useState({});
  useEffect(() => {
    fetch(`${API_URL}/api/uploads?page=Formimage`)
      .then((res) => res.json())
      .then((data) => {

        const grouped = {};
        data.forEach((img) => {
          if (img.position === "banners") {
            if (!grouped[img.position]) grouped[img.position] = [];
            grouped[img.position].push(img);
          } else {
            grouped[img.position] = img;
          }
        });

        setImages(grouped);
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    district: "",
    agree: false,
    recaptchaToken: null,
  });
  const [showRecaptcha, setShowRecaptcha] = useState(false);

  const siteKey = "6LebTYYrAAAAACUW4X0bOsRWh4ZBkWxStx0uBPww";
  const recaptchaRef = useRef(null);

  const handleRecaptchaChange = (token) => {
    setFormData((prev) => ({
      ...prev,
      recaptchaToken: token,
    }));
  };

  const handleChange = (e) => {
    let { name, value, type, checked } = e.target;

    if (name === "phone") {
      // allow numbers only
      value = value.replace(/\D/g, "");

      // first number must be 6-9
      if (value.length > 0 && !/^[6-9]/.test(value)) {
        toast.error("Phone number must start with 6, 7, 8 or 9");
        return;
      }

      // max 10 digits only
      if (value.length > 10) {
        toast.error("Only 10 digits allowed");
        return;
      }
    }

    if (name === "name") {
      // allow only letters and spaces
      value = value.replace(/[^a-zA-Z\s]/g, "");
    }

    if (name === "district") {
      // allow only letters and spaces
      value = value.replace(/[^a-zA-Z\s]/g, "");
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const isFormValid = () => {
    const phoneRegex = /^[6-9]\d{9}$/;

    return (
      formData.name.trim() &&
      formData.email.trim() &&
      phoneRegex.test(formData.phone) &&
      formData.district.trim() &&
      formData.agree
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (!/^[A-Za-z\s]+$/.test(formData.name.trim())) {
      toast.error("Name should contain only letters and spaces");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      toast.error("Enter a valid email address");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      toast.error("Enter a valid 10-digit phone number");
      return;
    }

    if (!formData.district.trim()) {
      toast.error("Please enter your district");
      return;
    }

    if (!formData.agree) {
      toast.error("Please accept Terms and Conditions");
      return;
    }
    if (!showRecaptcha) {
      setShowRecaptcha(true);
      return;
    }

    if (!formData.recaptchaToken) {
      toast.error("Please complete the reCAPTCHA verification");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          location: {
            state: "Kerala",
            district: formData.district,
            place: "Place",
          },
          mobile: formData.phone,
          email: formData.email,
          source: "Others",
        }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || "Registered successfully!");
        // reset form and hide captcha
        setFormData({
          name: "",
          email: "",
          phone: "",
          district: "",
          agree: false,
          recaptchaToken: null,
        });
        setShowRecaptcha(false);
      } else {
        toast.error(result.message || "Registration failed");
      }
    } catch (error) {

      toast.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="order-1 lg:order-2 bg-white w-full sm:w-[450px] h-auto lg:h-[800px] mb-6 lg:mb-0">
        <div className="flex font-poppins justify-start items-start">
          <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-6 md:p-8 max-w-[500px] sm:max-w-md md:max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-3 sm:mb-4 text-center">
              <h3 className="w-full text-center text-sm sm:text-base md:text-sm lg:text-lg font-semibold bg-gradient-to-r from-blue-600 to-teal-400 bg-clip-text text-transparent mb-3">
                . Registration Form .
              </h3>
            </div>
            <form onSubmit={handleSubmit} noValidate className="space-y-3 sm:space-y-4 md:space-y-5 text-xs sm:text-sm">
              <div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Name"
                  className="w-full placeholder-black border-b border-teal-400 focus:outline-none focus:border-blue-500 pb-1 px-2 text-sm sm:text-xs lg:text-xs"

                />
              </div>
              <div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email address"
                  className="w-full placeholder-black border-b border-teal-400 focus:outline-none focus:border-blue-500 pb-1 px-2 text-sm sm:text-xs lg:text-xs"

                />
              </div>
              <div>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone"
                  maxLength={10}
                  className="w-full placeholder-black border-b border-teal-400 focus:outline-none focus:border-blue-500 pb-1 px-2 text-sm sm:text-xs lg:text-xs"
                />
              </div>
              <div>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  placeholder="District"
                  className="w-full placeholder-black border-b border-teal-400 focus:outline-none focus:border-blue-500 pb-1 px-2 text-sm sm:text-xs lg:text-xs"

                />
              </div>

              {!showRecaptcha && (
                <div className="flex items-start justify-center gap-2 mt-2">
                  <input
                    type="checkbox"
                    name="agree"
                    checked={formData.agree}
                    onChange={handleChange}
                    className="w-4 h-4 flex-shrink-0"

                  />
                  <p className="text-[10px] sm:text-[8px] md:text-[10px] text-gray-500">
                    I accept the Terms and Conditions and Privacy Policy.
                  </p>
                </div>
              )}

              {showRecaptcha && (
                <div className="flex justify-center mt-4">
                  <div
                    className="transform origin-center"
                    style={{
                      transform: "scale(0.6)",
                      transformOrigin: "center",
                    }}
                  >
                    <ReCAPTCHA
                      ref={recaptchaRef}
                      sitekey={siteKey}
                      onChange={handleRecaptchaChange}
                      theme="light"
                      size="normal"
                    />
                  </div>
                </div>
              )}

              {/* Submit button always visible */}
              <button
                type="submit"
                className="w-[140px] sm:w-[140px] md:w-[170px] bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2 sm:py-2.5 font-bold text-xs sm:text-sm hover:opacity-90 transition-opacity mx-auto block font-poppins rounded-lg tracking-wide disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                disabled={showRecaptcha && !formData.recaptchaToken}
              >
                {showRecaptcha ? 'GET AFFILIATION' : 'GET AFFILIATION'}
              </button>
            </form>
          </div>
        </div>
        <div
          className="rounded-2xl mt-8 lg:mt-[50px] w-full max-w-[350px] sm:max-w-[500px] md:max-w-[700px] lg:max-w-[900px] aspect-[16/9] mx-auto flex items-center overflow-hidden"
          style={{ boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)" }}
        >
          {Array.isArray(images.banners) &&
            images.banners.map((item, index) => (
              <div
                key={index}
                className="w-full h-full bg-center bg-cover"
                style={{
                  backgroundImage: item?.image
                    ? `url(${item.image})`
                    : "url('/Mobile Banner@2x.webp')",
                }}
              />
            ))}
        </div>
      </div>
    </>
  );
};

export default Formpage;
