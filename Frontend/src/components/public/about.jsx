import React, { useState, useEffect } from "react";
import { CheckCircle, X, Award, Target, Heart, ShieldCheck, Users, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Breadcrumbs from "./Breadcrumbs";
import { toast } from "react-toastify";

const API_URL = import.meta.env.VITE_API;

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-[#EBEFFF] hover:shadow-md transition-all duration-500 flex flex-col items-start text-left group">
      <div className="w-16 h-16 bg-[#EFF3FF] rounded-2xl flex items-center justify-center mb-8 group-hover:scale-105 transition-transform duration-500">
        <Icon className="text-[#5B7CFA] w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-4 whitespace-nowrap">{title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed font-medium">{description}</p>
    </div>
  );
}

function About({ isSection = false }) {
  const [activeTab, setActiveTab] = useState("vision");
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  const tabData = {
    vision: {
      title: "Our Vision",
      content: "To be India's most trusted digital service network, bridging the gap between urban and rural communities through innovation.",
      icon: Target
    },
    mission: {
      title: "Our Mission",
      content: "To empower 10,000+ entrepreneurs by 2030, providing them with the tools and support to build sustainable digital businesses.",
      icon: Award
    },
    values: {
      title: "Our Values",
      content: "Integrity, Transparency, and Community First. We believe in growing together with our partners and franchisees.",
      icon: Heart
    }
  };

  const [images, setImages] = useState();
  const [banner, setBanner] = useState({});

  useEffect(() => {
    fetch(`${API_URL}/api/uploads?page=about`)
      .then((res) => res.json())
      .then((data) => {
        const grouped = {};
        data.forEach((item) => {
          grouped[item.position] = item;
        });
        setImages(grouped);
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/api/aboutbanner`)
      .then((res) => res.json())
      .then((data) => {
        if (data.length > 0) {
          setBanner(data[0]);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="bg-white min-h-screen font-outfit">
      {/* Blue Horizontal Line - Only for standalone page */}
      {!isSection && <div className="w-full h-2 bg-[rgb(var(--brand-primary))]"></div>}

      {!isSection && (
        <div className="bg-gray-50 py-4 px-4 md:px-12 border-b border-gray-100">
          <Breadcrumbs />
        </div>
      )}

      {/* Hero Section (Hidden if used as section on Home) */}
      {!isSection && (
        <section className="pt-16 pb-24 px-4 md:px-12 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-[rgb(var(--brand-primary))] font-bold text-sm">
                <span className="w-2 h-2 rounded-full bg-[rgb(var(--brand-primary))] animate-pulse"></span>
                About DigiMitram
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 leading-tight">
                Transforming Lives Through <span className="text-[rgb(var(--brand-primary))]">Digital Excellence</span>
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed max-w-xl">
                With 10+ years of experience, we empower individuals to offer digital, education, and IT services through a unified platform. We are the launchpad for entrepreneurs across Kerala.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => navigate("/register")}
                  className="bg-[rgb(var(--brand-primary))] text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-blue-200 hover:bg-[rgb(var(--brand-primary-hover))] transition-all cursor-pointer"
                >
                  Start Your Journey
                </button>
                <button
                  onClick={openModal}
                  className="flex items-center gap-3 px-6 py-4 font-bold text-gray-900 hover:text-[rgb(var(--brand-primary))] transition-colors group cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-all">
                    <X className="w-6 h-6 rotate-45" />
                  </div>
                  Watch Our Story
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 bg-blue-50 rounded-[2.5rem] -rotate-2 -z-10"></div>
              <img
                src={images?.bannervideo?.image || "/placeholder.webp"}
                alt="About DigiMitram"
                className="w-full h-auto rounded-[2rem] shadow-2xl object-cover transform rotate-2 hover:rotate-0 transition-transform duration-500"
                onError={(e) => { e.target.src = "/Asset 39@2x.webp" }}
              />
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className={`${isSection ? "pt-4 pb-12" : "py-12"} bg-white`}>
        <div className="max-w-7xl mx-auto px-4 md:px-12 text-center">
          <div className="mb-10 space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
              Why Choose <span className="text-[rgb(var(--brand-primary))]">DigiMitram?</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg font-medium leading-relaxed">
              Start your own digital service business and become a trusted service provider in your community with DigiMitram.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <FeatureCard
              icon={ShieldCheck}
              title="Low Investment, High Potential"
              description="Begin with minimal cost and earn through multiple government and digital services."
            />
            <FeatureCard
              icon={Briefcase}
              title="Professional Training & Guidance"
              description="Get complete training to handle services and customers with ease."
            />
            <FeatureCard
              icon={Users}
              title="Complete Business Support"
              description="Ongoing technical and operational support to help you run your center smoothly."
            />
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-4 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto bg-[#F5F8FF] rounded-[3rem] p-10 md:p-16 flex flex-col lg:flex-row gap-16 items-center border border-blue-50/50">
          <div className="flex-1 space-y-8 text-left">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] leading-tight">
              Trusted by Growing Entrepreneurs
            </h2>
            <p className="text-gray-500 text-base md:text-lg leading-relaxed max-w-lg">
              Join a network of successful DigiMitram partners who are building steady income by delivering essential services to their community.
            </p>
            <ul className="space-y-4">
              {[
                "Proven business model",
                "Transparent pricing with no hidden fees",
                "Reliable systems and service support"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-4 text-[#52525B] font-medium text-base">
                  <div className="w-6 h-6 rounded-full bg-[#22C55E] flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="text-white w-4 h-4" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="w-full lg:w-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Success Rate", value: "99.8%" },
              { label: "Business Support", value: "24/7" },
              { label: "Services You Can Offer", value: "50+" },
              { label: "Active Service Centers", value: "500+" }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-8 rounded-[1.5rem] shadow-sm border border-[#EBEFFF] flex flex-col items-start justify-center text-left min-w-[240px]">
                <div className="text-4xl font-bold text-[#5B7CFA]">{stat.value}</div>
                <div className="text-sm font-medium text-gray-500 mt-2">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="relative max-w-4xl w-full aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-10 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/CRoFQeIHL6Y?autoplay=1"
              title="About Us Video"
              frameBorder="0"
              allow="autoplay; encrypted-media"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
}

export default About;
