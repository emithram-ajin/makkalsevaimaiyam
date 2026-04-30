import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebookF, faYoutube, faTwitter, faLinkedinIn } from '@fortawesome/free-brands-svg-icons';

const API_URL = import.meta.env.VITE_API;

export default function Navbar() {
  const navItems = [
    { label: "HOME", path: "/" },
    { label: "ABOUT", path: "/about" },
    { label: "CERTIFICATIONS", path: "/certifications" },
    { label: "SERVICES", path: "/services" },
    { label: "GALLERY", path: "/gallery" },
    { label: "CONTACT", path: "/contact" },
  ];

  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [images, setImages] = useState();

  useEffect(() => {
    fetch(`${API_URL}/api/uploads?page=logo`)
      .then(res => res.json())
      .then(data => {
        const grouped = {};
        data.forEach(img => {
          grouped[img.position] = img;
        });
        setImages(grouped);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <>
      {/* Top Bar */}
      <div className="bg-[#235764] w-full top-0 ">
        <div className="max-w-8xl mx-auto px-2 sm:px-4 md:px-6 py-1.5 sm:py-2 md:py-2.5 flex justify-between items-center gap-1 sm:gap-2">
          {/* Social Media Icons */}
          <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2 flex-shrink-0">
            <a
              href="https://www.youtube.com/@digigramam.csc."
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 rounded-full bg-gradient-to-r from-[#0d9488] to-[#87d54b] items-center justify-center hover:scale-105 transition-transform duration-300"
            >
              <FontAwesomeIcon
                icon={faYoutube}
                className="text-white text-[10px] sm:text-xs md:text-sm transition-transform duration-300 group-hover:scale-110"
              />
            </a>

            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 rounded-full bg-gradient-to-r from-[#0d9488] to-[#87d54b] items-center justify-center hover:scale-105 transition-transform duration-300"
            >
              <FontAwesomeIcon
                icon={faFacebookF}
                className="text-white text-[10px] sm:text-xs md:text-sm transition-transform duration-300 group-hover:scale-110"
              />
            </a>

            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 rounded-full bg-gradient-to-r from-[#0d9488] to-[#87d54b] items-center justify-center hover:scale-105 transition-transform duration-300"
            >
              <FontAwesomeIcon
                icon={faTwitter}
                className="text-white text-[10px] sm:text-xs md:text-sm transition-transform duration-300 group-hover:scale-110"
              />
            </a>

            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 rounded-full bg-gradient-to-r from-[#0d9488] to-[#87d54b] items-center justify-center hover:scale-105 transition-transform duration-300"
            >
              <FontAwesomeIcon
                icon={faLinkedinIn}
                className="text-white text-[10px] sm:text-xs md:text-sm transition-transform duration-300 group-hover:scale-110"
              />
            </a>
          </div>

          {/* Contact Information */}
          <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2 flex-shrink min-w-0">
            <button
              className="rounded-xl hover:scale-102 transition-transform cursor-pointer flex-shrink min-w-0"
              onClick={() => window.open("https://course.eservicetraining.com/web/login", "_blank")}
            >
              <span className="flex items-center gap-0.5 sm:gap-1 md:gap-1 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1 border border-[#a8b9a9] rounded-xl bg-gradient-to-r from-[#0d9488] to-[#87d54b] transition-colors">
                <img
                  src="/courses.png"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/Cart Icon@2x.webp";
                  }}
                  alt="Shop Icon"
                  className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 object-contain flex-shrink-0"
                />
                <span className="text-white text-[10px] sm:text-xs md:text-sm lg:text-base font-medium whitespace-nowrap">
                  Courses
                </span>
              </span>
            </button>

            <button
              className="rounded-xl hover:scale-102 transition-transform cursor-pointer flex-shrink min-w-0"
              onClick={() => navigate('/shop')}
            >
              <span className="flex items-center gap-0.5 sm:gap-1 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1 border border-[#a8b9a9] rounded-xl bg-gradient-to-r from-[#0d9488] to-[#87d54b] transition-colors">
                <img
                  src={images?.shopicon?.image || "/Cart Icon@2x.webp"}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/Cart Icon@2x.webp";
                  }}
                  alt="Shop Icon"
                  className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 object-contain flex-shrink-0"
                />
                <span className="text-white text-[10px] sm:text-xs md:text-sm lg:text-base font-medium">
                  <span className="hidden sm:inline">SHOP DEVICES</span>
                  <span className="sm:hidden">SHOP</span>
                </span>
              </span>
            </button>

            <button
              className="rounded-xl hover:scale-102 transition-transform cursor-pointer flex-shrink min-w-0"
              onClick={() => {
                const confirmed = window.confirm("Do you want to chat on WhatsApp with +91 9539271222?");
                if (confirmed) {
                  window.open("https://wa.me/9539271222", "_blank");
                }
              }}
            >
              <span className="flex items-center gap-0.5 sm:gap-1 md:gap-2 border border-[#a8b9a9] bg-gradient-to-r from-[#0d9488] to-[#87d54b] px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1 rounded-xl">
                <img
                  src={images?.navbarsupport?.image || "/Asset 33@2x.webp"}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/Asset 33@2x.webp";
                  }}
                  alt="Support Icon"
                  className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 object-contain flex-shrink-0"
                />
                <span className="text-white text-[10px] sm:text-xs md:text-sm lg:text-base font-medium">
                  <span className="hidden sm:inline">+91 9539271222</span>
                  <span className="sm:hidden">Call</span>
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-white w-full shadow-md font-poppins top-0 z-40 sticky">
        <div className="max-w-8xl mx-auto flex items-center justify-between px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 flex-shrink-0">
            <img
              src={images?.toplogo?.image || "/digigramamtlogo.webp"}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/digigramamtlogo.webp";
              }}
              alt="Digigramam Janasevana Kendram Logo"
              className="h-6 sm:h-8 md:h-10 lg:h-12 w-auto object-contain"
            />
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-3 xl:gap-5 2xl:gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.path}
                className="relative group text-sm xl:text-base 2xl:text-lg hover:text-[#235764] transition-colors"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                {({ isActive }) => (
                  <div>
                    <span className={`${isActive ? "font-semibold text-black" : "text-gray-800"} whitespace-nowrap`}>
                      {item.label}
                    </span>
                    <span
                      className={`absolute left-0 -bottom-1 h-[3px] md:h-[4px] lg:h-[5px] bg-[#D9E535] transition-all duration-300 ease-in-out ${isActive ? "w-full" : ""}`}
                    />
                  </div>
                )}
              </NavLink>
            ))}
          </div>

          {/* Desktop Login Button */}
          <div className="hidden lg:flex flex-shrink-0 gap-2">
            <button
              className="bg-[#D9E535] px-3 xl:px-5 2xl:px-6 py-1 xl:py-1.5 text-sm xl:text-base 2xl:text-lg font-bold rounded-full border border-gray-200 hover:bg-[#c4d330] transition-colors cursor-pointer whitespace-nowrap"
              onClick={() => {
                navigate('/register');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Register
            </button>
            <button
              onClick={() => navigate('/login')}
              className="bg-[#D9E535] px-3 xl:px-5 2xl:px-6 py-1 xl:py-1.5 text-sm xl:text-base 2xl:text-lg font-bold rounded-full border border-gray-200 hover:bg-[#c4d330] transition-colors cursor-pointer whitespace-nowrap"
            >
              LOGIN
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex-shrink-0">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <div
          className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${menuOpen ? "opacity-100 pointer-events-auto bg-black/50 bg-opacity-40" : "opacity-0 pointer-events-none"}`}
          onClick={() => setMenuOpen(false)}
        >
          {/* Sidebar */}
          <div
            className={`fixed top-0 right-0 h-full w-[75%] sm:w-[60%] md:w-[45%] bg-white shadow-2xl z-60 transform transition-transform duration-300 ease-in-out ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <div className="flex items-center justify-end p-4 border-b border-gray-200">
              <button
                onClick={() => setMenuOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
              >
                <svg
                  className="w-6 h-6 text-gray-800"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Menu Content */}
            <div className="p-4 h-full overflow-y-auto">
              <ul className="flex flex-col">
                {navItems.map((item) => (
                  <li key={item.label}>
                    <NavLink
                      to={item.path}
                      onClick={() => {
                        setMenuOpen(false);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={({ isActive }) =>
                        `block py-3 px-4 transition-all duration-200 transform hover:scale-105 ${isActive ? "bg-gray-100 text-black font-semibold" : "text-gray-800"}`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {/* Login Buttons */}
              <div className="mt-6 pt-4 space-y-3">
                <button
                  className="w-full bg-[#D9E535] px-4 py-3 rounded-lg font-bold border border-gray-200 text-black hover:bg-[#c4d330] transition-all duration-200 transform hover:scale-105 shadow-md cursor-pointer"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/register');
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Register
                </button>
                <button
                  className="w-full bg-[#D9E535] px-4 py-3 rounded-lg font-bold border border-gray-200 text-black hover:bg-[#c4d330] transition-all duration-200 transform hover:scale-105 shadow-md cursor-pointer"
                  onClick={() => navigate('/login')}
                >
                  LOGIN
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}