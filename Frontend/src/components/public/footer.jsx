import React from "react";
import { Facebook, Twitter, Instagram, Linkedin, Phone, Mail, MapPin } from "lucide-react";
import { NavLink, Link } from "react-router-dom";

export default function Footer() {
  const handleScrollTo = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-[#593004] text-white pt-16 pb-8 relative">
      {/* Brand Top Line - Accent */}
      <div className="absolute top-0 left-0 w-full h-[6px] bg-gradient-to-r from-[#FFC107] via-[#FFD54F] to-[#FFC107]"></div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 flex flex-col lg:flex-row justify-between gap-12 lg:gap-24 mb-16">
        {/* Company Info */}
        <div className="space-y-6 max-w-sm">
          <h2 className="text-3xl font-bold tracking-tight text-[#FFC107]">Makkal Sevai Maiyam</h2>
          <p className="text-amber-100/80 text-sm md:text-base leading-relaxed font-medium">
            Makkal Sevai Maiyam helps you start and run your own Digital Service Center in Tamil Nadu with ease. Get training, support, and a reliable way to earn while serving your community.
          </p>
          <div className="flex gap-3">
            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="w-10 h-10 rounded-xl bg-[#422303] flex items-center justify-center hover:bg-[#FFC107] transition-all duration-300 group shadow-lg"
              >
                <Icon className="w-5 h-5 text-[#FFC107] group-hover:text-[#593004]" />
              </a>
            ))}
          </div>
        </div>

        {/* Right Side Cluster: Links & Contact */}
        <div className="flex flex-col md:flex-row gap-12 md:gap-20 lg:gap-28">
          {/* Quick Links */}
          <div className="min-w-[140px]">
            <h3 className="text-xl font-bold mb-6 text-[#FFC107]">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { label: "Home", action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
                { label: "About Us", action: () => handleScrollTo("about-section") },
                { label: "Services", action: () => handleScrollTo("services-section") },
                { label: "Pricing", path: "/pricing" },
                { label: "Contact", action: () => handleScrollTo("contact-section") }
              ].map((link, i) => (
                <li key={i}>
                  {link.action ? (
                    <button
                      onClick={link.action}
                      className="text-amber-100/80 hover:text-[#FFC107] transition-colors text-sm md:text-base font-medium"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <NavLink
                      to={link.path}
                      className="text-amber-100/80 hover:text-[#FFC107] transition-colors text-sm md:text-base font-medium"
                    >
                      {link.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-6 max-w-xs">
            <h3 className="text-xl font-bold text-[#FFC107]">Contact Info</h3>
            <div className="space-y-5">
              <div className="flex gap-4">
                <Phone className="w-5 h-5 text-[#FFC107] flex-shrink-0 mt-1" />
                <div className="text-amber-100/85 font-medium text-sm md:text-base">
                  <p>+91 70257 47777</p>
                  <p>+91 90488 53222</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Mail className="w-5 h-5 text-[#FFC107] flex-shrink-0 mt-1" />
                <p className="text-amber-100/85 font-medium text-sm md:text-base">makkalsevaimaiyam.official@gmail.com</p>
              </div>
              <div className="flex gap-4">
                <MapPin className="w-5 h-5 text-[#FFC107] flex-shrink-0 mt-1" />
                <p className="text-amber-100/85 font-medium text-sm md:text-base leading-relaxed">
                  Tamil Nadu Head Office, Chennai, Tamil Nadu
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-amber-100/70 text-sm font-medium">
          © 2026 Makkal Sevai Maiyam. All rights reserved.
        </p>
        <div className="flex gap-6 md:gap-8">
          {[
            { label: "Privacy Policy", path: "/privacy-policy" },
            { label: "Terms of Service", path: "/terms-of-service" },
            { label: "Cookie Policy", path: "/cookie-policy" },
          ].map((item, i) => (
            <Link
              key={i}
              to={item.path}
              className="text-amber-100/70 hover:text-[#FFC107] text-xs md:text-sm font-medium transition-colors"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                })
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
