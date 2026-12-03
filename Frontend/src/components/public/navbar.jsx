import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation, href } from "react-router-dom";

export default function Navbar() {
  const navItems = [
    { label: "Home", path: "/", id: "hero-section" },
    { label: "About", path: "/about", id: "about-section" },
    { label: "Services", path: "/services", id: "services-section" },
    { label: "Contact", path: "/contact", id: "contact-section" },
    { label: "Courses", href: "https://makkalsevaimaiyam.online/" },

  ];

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Home");
  const [scrolled, setScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/" && location.state?.scrollTo) {
      const sectionId = location.state.scrollTo;

      setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) {
          section.scrollIntoView({ behavior: "smooth" });

          const item = navItems.find((n) => n.id === sectionId);
          if (item) setActiveSection(item.label);
        }
      }, 100);

      window.history.replaceState({}, document.title);
    }

    if (location.pathname !== "/") {
      setActiveSection("");
      setScrolled(true);
      return;
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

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
      e.preventDefault();

      if (item.label === "Home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const section = document.getElementById(item.id);
        if (section) section.scrollIntoView({ behavior: "smooth" });
      }

      setActiveSection(item.label);
      setMenuOpen(false);
    } else {
      e.preventDefault();
      navigate("/", { state: { scrollTo: item.id } });
      setMenuOpen(false);
    }
  };

  return (
    <nav
      className={`fixed left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-in-out ${scrolled
        ? "top-2 w-[95%] lg:w-[90%] max-w-7xl bg-[#593004] border border-[#FFC107]/25 shadow-xl rounded-3xl py-1"
        : "top-4 w-[95%] lg:w-[90%] max-w-7xl bg-[#593004] border border-[#FFC107]/25 shadow-lg rounded-3xl py-1"
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <NavLink
              to="/"
              onClick={() => setActiveSection("Home")}
              className="flex items-center gap-2.5"
            >
              <img
                src="/makkalsevaimaiyamlogo.png"
                alt="Makkal Sevai Maiyam Logo"
                className={`transition-all duration-500 w-auto object-contain ${scrolled ? "h-11 md:h-12" : "h-12 md:h-14"}`}
              />
              <span className="font-extrabold text-sm sm:text-base md:text-lg tracking-tight text-[#FFC107] whitespace-nowrap">
                Makkal Sevai Maiyam
              </span>
            </NavLink>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex space-x-6 lg:space-x-10">
              {navItems.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[14px] lg:text-[15px] font-bold uppercase tracking-wider text-amber-50 hover:text-[#FFC107]"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    onClick={(e) => handleNavClick(e, item)}
                    className={() =>
                      `text-[14px] lg:text-[15px] font-bold uppercase tracking-wider ${activeSection === item.label
                        ? "text-[#FFC107] font-extrabold"
                        : "text-amber-50 hover:text-[#FFC107]"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              )}
            </div>
          </div>

          {/* Login */}
          <div className="hidden md:flex items-center">
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-2.5 rounded-full font-bold text-sm lg:text-base transition-all duration-500 shadow-lg uppercase tracking-wide cursor-pointer 
              bg-[#FFC107] text-[#593004] hover:bg-[#FFD54F] shadow-black/20 hover:scale-105"
            >
              Login
            </button>
          </div>

          {/* Mobile menu */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-md text-[#FFC107] hover:bg-white/10"
            >
              {!menuOpen ? (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
      >
        <div className="px-4 pt-2 pb-6 space-y-2 bg-[#593004] border-t border-[#FFC107]/20 shadow-xl rounded-b-3xl">
          {navItems.map((item) =>
            item.href ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`block px-3 py-3 rounded-md text-base font-bold uppercase tracking-wide ${activeSection === item.label
                  ? "text-[#FFC107] bg-white/10"
                  : "text-amber-50 hover:text-[#FFC107] hover:bg-white/5"
                  }`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.label}
                to={item.path}
                onClick={(e) => handleNavClick(e, item)}
                className={() =>
                  `block px-3 py-3 rounded-md text-base font-bold uppercase tracking-wide ${activeSection === item.label
                    ? "text-[#FFC107] bg-white/10"
                    : "text-amber-50 hover:text-[#FFC107] hover:bg-white/5"
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}

          <button
            onClick={() => {
              setMenuOpen(false);
              navigate("/login");
            }}
            className="w-full mt-4 bg-[#FFC107] text-[#593004] px-4 py-3 rounded-full font-bold shadow-md"
          >
            Login
          </button>
        </div>
      </div>
    </nav>
  );
}