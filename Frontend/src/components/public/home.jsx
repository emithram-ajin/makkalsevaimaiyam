import React from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import About from "./about";
import ServicesSection from "./Services";
import Testimonials from "./Testimonials";
import Contact from "./contact";

function StatItem({ value, label }) {
  return (
    <div className="flex flex-col items-start">
      <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-[rgb(var(--brand-primary))] leading-none">
        {value}
      </h2>
      <p className="text-[10px] md:text-[11px] text-gray-500 font-semibold uppercase tracking-wider mt-1 md:mt-2">
        {label}
      </p>
    </div>
  );
}

function Home() {
  const navigate = useNavigate();

  return (
    <div className="bg-white min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Hero Section */}
      <section id="hero-section" className="relative overflow-hidden bg-white h-screen flex items-center pt-24 md:pt-32 border-b-8 border-[rgb(var(--brand-primary))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-8 items-center">
            {/* Left Content */}
            <div className="z-10 py-12 md:py-20 pr-4">
              <div className="space-y-4 md:space-y-6 font-anek">
                <div className="space-y-0 md:space-y-1">
                  <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[#2D3142]">
                    தொடங்குங்கள் ஒரு
                  </h1>
                  <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-extrabold leading-tight whitespace-nowrap gradient-text">
                    டிஜிட்டல் வணிகம்
                  </h1>
                  <h1 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-[#2D3142] leading-tight whitespace-nowrap">
                    உங்கள் ஊரிலேயே
                  </h1>
                </div>
                
                <p className="text-base md:text-lg text-gray-700 font-bold max-w-lg leading-relaxed">
                  வெற்றிகரமான 3000-க்கும் மேற்பட்ட டிஜிட்டல் தொழில்முனைவோருடன் நீங்களும் இணையுங்கள்
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate("/register")}
                    className="bg-[rgb(var(--brand-primary))] text-white px-6 py-3 rounded-full font-bold text-base hover:bg-[rgb(var(--brand-primary-hover))] transition-all duration-300 shadow-lg shadow-blue-200 flex items-center gap-2 cursor-pointer"
                  >
                    Get Started
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                  
                  <button
                    onClick={() => window.open("https://wa.me/9539271222", "_blank")}
                    className="bg-blue-50 text-[rgb(var(--brand-primary))] px-6 py-3 rounded-full font-bold text-base hover:bg-blue-100 transition-all duration-300 cursor-pointer"
                  >
                    Talk to an Expert
                  </button>
                </div>

                {/* Stats */}
                <div className="pt-8 md:pt-12 flex flex-wrap gap-x-16 gap-y-4">
                  <StatItem value="500+" label="Active Centers" />
                  <StatItem value="10+" label="Years Experience" />
                  <StatItem value="200+" label="Services Offered" />
                </div>
              </div>
            </div>

            {/* Right Image */}
            {/* Right Image */}
            <div className="hidden lg:block absolute bottom-0 right-[-5%] h-[95%] w-[60%] z-0">
              {/* Background Circle */}
              <div className="absolute top-[65%] right-[15%] -translate-y-1/2 w-[45vw] aspect-square bg-blue-100/80 rounded-full -z-10 transition-all duration-300"></div>
              
              <img
                src="/Asset 39@2x.webp"
                alt="Makkal Sevai Maiyam Team"
                className="absolute bottom-0 right-0 h-full w-full object-contain object-bottom transform hover:scale-[1.02] transition-transform duration-500"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/Asset 39@2x.webp";
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Render About Component as a Section */}
      <div id="about-section" className="pt-4 scroll-mt-24">
        <About isSection={true} />
      </div>

      <div id="services-section" className="scroll-mt-24">
        <ServicesSection />
      </div>
      
      <Testimonials />
      
      <div id="contact-section" className="scroll-mt-24">
        <Contact isSection={true} />
      </div>
    </div>
  );
}

export default Home;
