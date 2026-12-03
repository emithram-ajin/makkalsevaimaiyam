import React from "react";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Rajesh Kumar",
    role: "Franchise Owner",
    text: "Starting my Makkal Sevai Maiyam center was the best decision. The setup was simple and I started getting regular customers within a short time.",
    image: "/testimonial1.png"
  },
  {
    name: "Sumesh A S ",
    role: "Franchise Owner",
    text: "Training and support are very helpful. Even without prior experience, I was able to manage all services",
    image: "/testimonials5.jpeg"
  },
  {
    name: "Jyothi V Pillai",
    role: "Franchise Owner",
    text: "Good income opportunity with continuous support. Customers trust our center for all digital and government services.",
    image: "/testimonials4.jpeg"
  },
];

function TestimonialCard({ name, role, text, image }) {
  return (
    <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-[#F3E5AB] flex flex-col justify-between h-full relative group hover:shadow-md transition-all duration-500">
      <div className="absolute top-10 right-10">
        <Quote className="text-[#FFC107] w-10 h-10 transform rotate-180 opacity-40" />
      </div>

      <div>
        <div className="flex gap-1 mb-6">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-5 h-5 fill-[#FFC107] text-[#FFC107]" />
          ))}
        </div>
        <p className="text-[#52525B] text-base leading-relaxed font-medium mb-12 italic">
          "{text}"
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="text-left">
          <h4 className="text-[#1A1A1A] font-bold text-lg leading-tight">
            {name}
          </h4>
          <p className="text-gray-400 text-sm font-semibold">{role}</p>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="py-24 bg-[#FDF8F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-20 space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
            What Our <span className="gradient-text">Partners Say</span>
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg font-medium">
            Real experiences from Makkal Sevai Maiyam franchise owners building successful digital service centers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} {...t} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto">
          <div className="space-y-2">
            <div className="text-5xl font-bold text-[rgb(var(--brand-primary))]">4.9/5</div>
            <div className="text-gray-500 font-bold text-sm uppercase tracking-wider">Average Partner Rating</div>
          </div>
          <div className="space-y-2 border-x border-amber-200 hidden md:block">
            <div className="text-5xl font-bold text-[rgb(var(--brand-primary))]">2000+</div>
            <div className="text-gray-500 font-bold text-sm uppercase tracking-wider">People Served Daily</div>
          </div>
          {/* Mobile version of the middle stat to avoid borders */}
          <div className="space-y-2 md:hidden">
            <div className="text-5xl font-bold text-[rgb(var(--brand-primary))]">2000+</div>
            <div className="text-gray-500 font-bold text-sm uppercase tracking-wider">People Served Daily</div>
          </div>
          <div className="space-y-2">
            <div className="text-5xl font-bold text-[rgb(var(--brand-primary))]">98%</div>
            <div className="text-gray-500 font-bold text-sm uppercase tracking-wider">Partner Satisfaction</div>
          </div>
        </div>
      </div>

    </section>
  );
}
