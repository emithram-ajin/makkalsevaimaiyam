import React from "react";

const services = [
  { title: "Govt Services", icon: "/Asset 11.png" },
  { title: "Banking Services", icon: "/Asset 12.png" },
  { title: "Matrimonial", icon: "/Asset 13.png" },
  { title: "Recharge & Bill Payment", icon: "/Asset 14.png" },
  { title: "Tax Services", icon: "/Asset 15.png" },
  { title: "Travel Services", icon: "/Asset 16.png" },
  { title: "Education Services", icon: "/Asset 17.png" },
  { title: "Marketing Services", icon: "/Asset 18.png" },
  { title: "Web/App Developement", icon: "/Asset 19.png" },
  { title: "Courier Services", icon: "/Asset 20.png" },
];

function ServiceItem({ title, icon }) {
  return (
    <div className="flex flex-col items-center text-center group cursor-pointer">
      <div className="w-24 h-24 md:w-32 md:h-32 flex items-center justify-center mb-4 group-hover:scale-110 transition-all duration-500 relative">
        <img 
          src={icon} 
          alt={title} 
          className="w-full h-full object-contain relative z-10" 
        />
      </div>
      <p className="text-[rgb(var(--brand-primary))] font-bold text-base md:text-lg max-w-[160px] leading-tight">
        {title}
      </p>
    </div>
  );
}

export default function ServicesSection() {
  return (
    <section id="services-section" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-16 space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
            Our <span className="text-[rgb(var(--brand-primary))]">Services</span>
          </h2>
          <p className="text-gray-500 max-w-3xl mx-auto text-sm md:text-base font-medium leading-relaxed">
            Our business model works with the objective of expanding the scope of entrepreneurship among the common class of people by providing them with an ocean of opportunities under Common Services segment. Our businesses have expanded all over the Kerala state with the increase
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-y-12 gap-x-8">
          {services.map((service, index) => (
            <ServiceItem key={index} {...service} />
          ))}
        </div>
      </div>
    </section>
  );
}
