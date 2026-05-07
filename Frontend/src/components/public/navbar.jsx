import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navItems = [
    { label: "Home", path: "/", id: "hero-section" },
    { label: "About", path: "/about", id: "about-section" },
    { label: "Services", path: "/services", id: "services-section" },
    { label: "Contact", path: "/contact", id: "contact-section" },
  ];

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Home");
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Handle scrolling to section if passed via navigation state
    if (location.pathname === "/" && location.state?.scrollTo) {
      const sectionId = location.state.scrollTo;
      setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) {
          section.scrollIntoView({ behavior: "smooth" });
          // Find label for active section
          const item = navItems.find(n => n.id === sectionId);
          if (item) setActiveSection(item.label);
        }
      }, 100);
      // Clear state after handling
      window.history.replaceState({}, document.title);
    }

    if (location.pathname !== "/") {
      setActiveSection("");
      return;
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 10);

      const scrollPosition = window.scrollY + 100;

      for (const item of navItems) {
        const section = document.getElementById(item.id);
        if (section) {
          const { offsetTop, offsetHeight } = section;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(item.label);
          }
        }
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname, location.state]);

  const handleNavClick = (e, item) => {
    if (location.pathname === "/") {
      // If already on home page, scroll smoothly
      e.preventDefault();
      if (item.label === "Home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const section = document.getElementById(item.id);
        if (section) {
          section.scrollIntoView({ behavior: "smooth" });
        }
      }
      setActiveSection(item.label);
      setMenuOpen(false);
    } else {
      // If on another page, navigate to home with scroll state
      e.preventDefault();
      navigate("/", { state: { scrollTo: item.id } });
      setMenuOpen(false);
    }
  };

  return (
    <nav
      className={`bg-white w-full sticky top-0 z-50 transition-all duration-300 ${scrolled
        ? "border-b border-gray-200 shadow-sm"
        : "border-b border-transparent"
        }`}
    >      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 md:h-24">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <NavLink to="/" onClick={() => setActiveSection("Home")} className="flex items-center gap-2">
              <img
                src="/digimithramlogo.png"
                alt="DigiMitram Logo"
                className="h-12 md:h-16 w-auto object-contain"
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
                  onClick={(e) => handleNavClick(e, item)}  
                  className={() =>
                    `text-[15px] lg:text-base font-medium transition-colors duration-200 ${
                      activeSection === item.label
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
              onClick={(e) => handleNavClick(e, item)}
              className={() =>
                `block px-3 py-3 rounded-md text-base font-medium ${
                  activeSection === item.label
                    ? "text-[rgb(var(--brand-primary))] bg-blue-50 font-semibold"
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
