import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Filter, Search, Star, X } from "lucide-react";
import instance from "../api/axios";
import { Loading1 } from '../utils/Constants';
import { HiOutlineLink } from "react-icons/hi";
import { toast } from "react-toastify";

function AvailableService() {
  const [options, setOptions] = useState(["All Services"]);
  const [selected, setSelected] = useState("All Services");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [allServices, setAllServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [recommendedServices, setRecommendedServices] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const dropdownRef = useRef(null);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [loading, setLoading] = useState(true)


  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);

        const userRes = await instance.get("/user/current-user");

        const user = userRes.data.user;
        if (!user) {
          console.warn("No user found");
          return;
        }

        const userRegion = (user.region || "India").toString().toLowerCase();

        const res = await instance.get("/servicelinkget");

        if (!res.data.success) {
          console.warn("Services fetch unsuccessful");
          return;
        }

        const services = res.data.data.services || [];

        // Safe region comparison
        const filtered = services.filter((s) => {
          const serviceRegion = s.region ? s.region.toString().toLowerCase() : "";
          return serviceRegion === userRegion || s.isGlobal === true;
        });


        setAllServices(filtered);
        setFilteredServices(filtered);

        const recommended = filtered
          .filter((s) => s.priority === 1)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 12);

        setRecommendedServices(recommended);
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);


  // fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await instance.get("/category/categories");
        if (res.data.success) {
          const categoryNames = res.data.categories.map((c) => c.name);
          setOptions(["All Services", ...categoryNames]);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchCategories();
  }, []);

  // fetch favorites
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await instance.get("/favorites");
        if (res.data.success) {
          setFavorites(res.data.favorites);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (service) => {
    const isCurrentlyFavorite = favorites.some((f) => f._id === service._id);
    try {
      const res = await instance.post("/favorites/toggle", {
        serviceId: service._id,
      });
      if (res.data.success) {
        setFavorites(res.data.favorites);
        if (isCurrentlyFavorite) {
          toast.success("Removed from favorites");
        } else {
          toast.success("Added to favorites");
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleOptionSelect = (option) => {
    setSelected(option);
    setDropdownOpen(false);

    if (option === "All Services") {
      setFilteredServices(allServices);
    } else {
      setFilteredServices(
        allServices.filter(
          (s) => s.category?.name?.toLowerCase() === option.toLowerCase()
        )
      );
    }
  };

  const [searchTerm, setSearchTerm] = useState("");

  // search + category filter
  useEffect(() => {
    let filtered = allServices;

    if (selected !== "All Services") {
      filtered = filtered.filter(
        (s) => s.category?.name?.toLowerCase() === selected.toLowerCase()
      );
    }

    if (searchTerm.trim() !== "") {
      filtered = filtered.filter((s) =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredServices(filtered);
  }, [allServices, selected, searchTerm]);
 
  // Click outside listener for dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Service Card component
  // Service Card component
  const ServiceCard = ({
    service,
    showStar = false,
    isStarred = false,
    onStarClick = null,
    onClick = null,
  }) => (
    <div onClick={() => onClick && onClick(service)} className="group h-full">
      <div className="bg-white border-2 border-gray-200 rounded-xl p-4 flex flex-col justify-between items-center text-center relative cursor-pointer shadow-md hover:shadow-lg transition-all duration-300 h-full">
        {/* Favorite Button */}
        {showStar && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStarClick && onStarClick(service);
            }}
            className="absolute top-2 right-2 text-yellow-400 hover:text-yellow-500 transition cursor-pointer"
          >
            {isStarred ? (
              <Star fill="#FFC83D" stroke="none" size={20} />
            ) : (
              <Star size={20} />
            )}
          </button>
        )}

        {/* Icon */}
        <div className="text-3xl mb-3 bg-gray-100 w-14 h-14 flex items-center justify-center rounded-xl overflow-hidden">
          {service.icon?.data ? (
            <img
              src={`data:${service.icon.contentType};base64,${btoa(
                new Uint8Array(service.icon.data.data).reduce(
                  (data, byte) => data + String.fromCharCode(byte),
                  ""
                )
              )}`}
              alt={service.name}
              className="w-full h-full object-contain p-1"
            />
          ) : service.category?.image ? (
            <img
              src={`${import.meta.env.VITE_API}/api/category/image/${service.category._id
                }`}
              alt={service.category.name}
              className="w-full h-full object-contain p-1"
            />
          ) : (
            <span className="text-[#593004]">
              <HiOutlineLink size={38} />
            </span>
          )}
        </div>

        {/* Name */}
        <div className="font-semibold text-gray-900 uppercase text-sm leading-tight line-clamp-2 mt-auto">
          {service.name}
        </div>
      </div>
    </div>
  );

  const customerDetails = async () => {
    try {
      const res = await instance.post('/userserviceadd', {
        user: localStorage.getItem('userId'),
        service: selectedService._id,
        customername: customerName,
        phone: customerMobile
      });

      if (res.data.success) {
        setCustomerName("");
        setCustomerMobile("");
        return { success: true };
      } else {
        return { success: false };
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      return { success: false, message: error };
    }
  }

  const openLink = (url) => {
    if (!url || typeof url !== "string") {
      console.error("Invalid URL:", url);
      return;
    }

    let fullUrl = url.trim();
    if (!/^https?:\/\//i.test(fullUrl)) {
      fullUrl = "https://" + fullUrl;
    }

    window.open(fullUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <div className="w-full min-h-screen bg-gray-50">
        {loading ? (
          <Loading1 />
        ) : (
          <>
            <div className="text-center py-8 px-4">
              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Explore Our Services
              </h2>
              <p className="mt-3 text-gray-500 max-w-3xl mx-auto font-medium text-lg leading-relaxed">
                Browse through our wide range of government, utility, and other essential services
              </p>
            </div>
 
            {/* Search and Filter */}
            <div className="flex justify-center items-center gap-4 px-4 mb-10">
              {/* Search Box */}
              <div className="relative w-full max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Search className="w-5 h-5 text-gray-400" />
                </span>
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#593004]/20 focus:border-[#593004] transition-all placeholder:text-gray-400"
                />
              </div>
 
              {/* Filter Dropdown */}
              <div className="relative w-52" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="relative w-full py-2.5 pl-10 pr-10 bg-white border border-gray-300 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-[#593004]/20 focus:border-[#593004] cursor-pointer transition-all"
                >
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Filter className="w-5 h-5 text-gray-400" />
                  </span>
                  <span className="block truncate font-medium text-gray-700">
                    {selected === "All Services" ? "All Services" : selected}
                  </span>
                  <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""
                        }`}
                    />
                  </span>
                </button>
 
                {dropdownOpen && (
                  <div className="absolute mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl z-[100] py-1 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    {options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleOptionSelect(option)}
                        className={`w-full py-2.5 px-6 text-left text-[13px] font-bold uppercase transition-all duration-200 cursor-pointer ${
                          selected === option
                            ? "bg-[#FDF8F2] text-[#593004]"
                            : "text-gray-600 hover:bg-[#593004] hover:text-[#FFC107]"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>


            {/* Services Sections */}
            <div className="max-w-6xl mx-auto px-6 space-y-10">

              {searchTerm.trim() === "" && (
                <>
                  {/* Favorites */}
                  <section className="bg-white p-6 rounded-xl">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                        <span className="mr-2">
                          <Star fill="#FFC83D" stroke="none" />
                        </span>
                        Your Favorites
                      </h2>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-8">
                      {favorites.length === 0 ? (
                        <p className="col-span-6 text-gray-500 text-center py-8">
                          No favorite services
                        </p>
                      ) : (
                        favorites.map((service) => (
                          <ServiceCard
                            key={`fav-${service._id}`}
                            service={service}
                            showStar={true}
                            isStarred={true}
                            onStarClick={handleToggleFavorite}
                            onClick={(s) => {
                              setSelectedService(s);
                              setShowModal(true);
                            }}
                          />
                        ))
                      )}
                    </div>
                  </section>

                  {/* Recommended */}
                  <section className="bg-white p-6 rounded-xl">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                      Recommended Services
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
                      {recommendedServices.map((service) => (
                        <ServiceCard
                          key={`rec-${service._id}`}
                          service={service}
                          onClick={(s) => {
                            setSelectedService(s);
                            setShowModal(true);
                          }}
                        />
                      ))}
                    </div>
                  </section>
                </>
              )}

              {/* All Services */}
              <section className="bg-white p-6 rounded-xl">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  {selected === "All Services"
                    ? "All Services"
                    : `${selected} Services`}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
                  {filteredServices
                    .slice()
                    .sort((a, b) => {
                      // Move priority 1 to top
                      if (a.priority === 1 && b.priority !== 1) return -1;
                      if (b.priority === 1 && a.priority !== 1) return 1;
                      // If same priority, sort by newest first
                      return new Date(b.createdAt) - new Date(a.createdAt);
                    })
                    .map((service) => {
                      const isFavorite = favorites.some((f) => f._id === service._id);
                      return (
                        <ServiceCard
                          key={`all-${service._id}`}
                          service={service}
                          showStar={true}
                          isStarred={isFavorite}
                          onStarClick={handleToggleFavorite}
                          onClick={(s) => {
                            setSelectedService(s);
                            setShowModal(true);
                          }}
                        />
                      );
                    })}
                </div>
              </section>
            </div>
          </>
        )}
      </div>

      {/* Modal for customer details */}
      {showModal && selectedService && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 cursor-pointer"
              onClick={() => setShowModal(false)}
            >
              <X color="black" />
            </button>
            <h2 className="text-lg font-semibold mb-4">
              Enter customer details
            </h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name:
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mobile Number:
              </label>
              <input
                type="text"
                value={customerMobile}
                onChange={(e) => setCustomerMobile(e.target.value)}
                placeholder="Enter customer 10-digit mobile number"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 bg-gray-200 rounded-lg cursor-pointer"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
              <button
                className={`px-4 py-2 rounded-lg cursor-pointer ${customerName.trim() && /^\d{10}$/.test(customerMobile)
                    ? "bg-[#593004] text-[#FFC107] hover:bg-[#422303]"
                    : "bg-gray-400 text-white cursor-not-allowed"
                  }`}
                disabled={!customerName.trim() || !customerMobile.trim()}
                onClick={async () => {
                  if (!customerName.trim() || !/^\d{10}$/.test(customerMobile)) {
                    toast.warn(
                      "Please enter a valid 10-digit mobile number and customer name."
                    );
                    return;
                  }

                  const res = await customerDetails();
                  if (res?.success) {
                    openLink(selectedService.link);
                    setShowModal(false);
                  }
                }}
              >
                Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AvailableService;
