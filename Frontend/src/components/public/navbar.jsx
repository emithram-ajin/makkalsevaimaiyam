import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navItems = [
    { label: "Home", path: "/" },
    { label: "About", path: "/about" },
    { label: "Services", path: "/services" },
    { label: "Contact", path: "/contact" },
  ];

  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleAboutClick = (e) => {
    const aboutSection = document.getElementById("about-section");
    if (window.location.pathname === "/" && aboutSection) {
      e.preventDefault();
      aboutSection.scrollIntoView({ behavior: "smooth" });
      setMenuOpen(false);
    }
  };

  const handleServicesClick = (e) => {
    const servicesSection = document.getElementById("services-section");
    if (window.location.pathname === "/" && servicesSection) {
      e.preventDefault();
      servicesSection.scrollIntoView({ behavior: "smooth" });
      setMenuOpen(false);
    }
  };

  const handleContactClick = (e) => {
    const contactSection = document.getElementById("contact-section");
    if (window.location.pathname === "/" && contactSection) {
      e.preventDefault();
      contactSection.scrollIntoView({ behavior: "smooth" });
      setMenuOpen(false);
    }
  };

  return (
    <nav className="bg-white w-full sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 md:h-24">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <NavLink to="/" className="flex items-center gap-2">
              <img
                src="/digimithramlogo.png"
                alt="DigiMitram Logo"
                className="h-10 md:h-12 w-auto object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/digimithramlogo.png";
                }}
              />
            </NavLink>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex space-x-8 lg:space-x-12">
              {navItems.map((item) => (
                <NavLink
                  key={item.label}
                  to={item.path}
                  onClick={
                    item.label === "About"
                      ? handleAboutClick
                      : item.label === "Services"
                      ? handleServicesClick
                      : item.label === "Contact"
                      ? handleContactClick
                      : undefined
                  }
                  className={({ isActive }) =>
                    `text-[15px] lg:text-base font-medium transition-colors duration-200 ${
                      isActive && item.label !== "About" && item.label !== "Services" && item.label !== "Contact"
                        ? "text-[rgb(var(--brand-primary))] font-semibold"
                        : "text-gray-600 hover:text-[rgb(var(--brand-primary))]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Login Button */}
          <div className="hidden md:flex items-center">
            <button
              onClick={() => navigate("/login")}
              className="bg-[rgb(var(--brand-primary))] text-white px-8 py-2.5 rounded-full font-semibold text-base hover:bg-[rgb(var(--brand-primary-hover))] transition-all duration-300 shadow-lg shadow-blue-200 cursor-pointer"
            >
              Login
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {!menuOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="px-4 pt-2 pb-6 space-y-2 bg-white border-t border-gray-100 shadow-xl">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              onClick={(e) => {
                if (item.label === "About") {
                  handleAboutClick(e);
                } else if (item.label === "Services") {
                  handleServicesClick(e);
                } else if (item.label === "Contact") {
                  handleContactClick(e);
                } else {
                  setMenuOpen(false);
                }
              }}
              className={({ isActive }) =>
                `block px-3 py-3 rounded-md text-base font-medium ${
                  isActive && item.label !== "About" && item.label !== "Services" && item.label !== "Contact"
                    ? "text-[rgb(var(--brand-primary))] bg-blue-50"
                    : "text-gray-600 hover:text-[rgb(var(--brand-primary))] hover:bg-gray-50"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            onClick={() => {
              setMenuOpen(false);
              navigate("/login");
            }}
            className="w-full mt-4 bg-[rgb(var(--brand-primary))] text-white px-4 py-3 rounded-full font-semibold text-center shadow-md"
          >
            Login
          </button>
        </div>
      </div>
    </nav>
  );
}