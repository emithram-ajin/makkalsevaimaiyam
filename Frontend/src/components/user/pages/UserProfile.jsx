import { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Smartphone,
  Mail,
  CircleCheckBig,
  History,
  Download,
  Key,
  Image,
  GraduationCap,
  FileText,
  Calendar,
  Clock,
  Gift,
  User,
  IndianRupee,
  Ear,
  Phone,
  Pen,
  LogIn,
  MapPinHouse,
  MapPinPlus,
  Plus,
  X,
  Globe,
  Info,
  ShieldPlus,
} from "lucide-react";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";

// Temporary 2-day hide for Download Certificate button.
// Set to false to re-enable.
const HIDE_DOWNLOAD_CERTIFICATE = true;
import { useNavigate } from "react-router-dom";
import instance from "../api/axios.js";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

//  Leaflet
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loading1 } from "../utils/Constants.jsx";

const markerIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const Userprofile = ({ Click }) => {
  const navigate = useNavigate();
  const pageRef = useRef();

  const [showAll, setShowAll] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [agreementLoading, setAgreementLoading] = useState(false);
  const [certificateLoading, setCertificateLoading] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [mapLink, setMapLink] = useState("");
  const [updatingLocation, setUpdatingLocation] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [resolvedCoords, setResolvedCoords] = useState(null);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);



  const handleFetchLiveLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setResolvedCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setMapLink("");
        toast.success("Live Location Fetched! 🎯");
        setIsFetchingLocation(false);
      },
      (error) => {
        console.error("Error fetching location:", error);
        if (error.code === error.PERMISSION_DENIED) {
          toast.error("Location access denied. Please click the site settings icon in your URL bar and allow location access.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          toast.error("Device location is turned off. Please enable location services in your system settings and try again.");
        } else if (error.code === error.TIMEOUT) {
          toast.error("Location request timed out. Please check your signal or try again.");
        } else {
          toast.error("An unknown error occurred while fetching location.");
        }
        setIsFetchingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleResolveLocation = async () => {
    if (!mapLink.trim()) return toast.warn("Please paste a link first");
    setResolving(true);
    setResolvedCoords(null);
    try {
      const response = await instance.post("/user/resolve-location", { url: mapLink });
      if (response.data.success) {
        setResolvedCoords(response.data.coordinates);
        toast.success("Location Resolved! 🎯");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not resolve link. Please try a different link.");
    } finally {
      setResolving(false);
    }
  };

  const handleUpdateLocation = async () => {
    if (!resolvedCoords && !mapLink.trim()) {
      return toast.error("Please enter and resolve a Google Maps link first");
    }

    setUpdatingLocation(true);
    try {
      // Use resolvedCoords if available, otherwise fallback to mapLink string
      const payload = {
        location_link: resolvedCoords || mapLink
      };

      await instance.put(`/user/update/${user._id}`, payload);
      
      toast.success("Location updated successfully! 📍");
      setIsLocationModalOpen(false);
      setMapLink("");
      setResolvedCoords(null);
      fetchUsers();
    } catch (err) {
      console.error("Update error:", err);
      toast.error(err.response?.data?.message || "Failed to update location. Please try again.");
    } finally {
      setUpdatingLocation(false);
    }
  };

  // Fetch current user
  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await instance.get("/user/current-user");

      const currentUser = res.data.user;

      if (!currentUser || !currentUser._id) throw new Error("No user found");

      setUser(currentUser);
      setVerified(currentUser.verification || false);
      setServices(
        currentUser.active_services?.map((s) => ({
          name: s.service_name,
          date: s.start_date,
        })) || []
      );

      return currentUser;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      setError("Failed to fetch current user");
      setUser(null);
      setServices([]);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const downloadcetrificate = async () => {
    if (!user?.profile_pic || user.profile_pic.trim() === "") {
      toast.error("Please upload your profile photo to download certificate");
      return;
    }
    setCertificateLoading(true);
    try {
      const result = await instance.get("/certificate", {
        responseType: "blob",
      });

      const contentType = result.headers["content-type"];
      if (contentType && contentType.includes("application/json")) {
        const reader = new FileReader();
        reader.onload = () => {
          const error = JSON.parse(reader.result);
          toast.error("server  error");
        };
        reader.readAsText(result.data);
        return;
      }

      const url = window.URL.createObjectURL(new Blob([result.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "certificate.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setCertificateLoading(false);

    } catch (error) {
      toast.error("Please upload your photo to download certificate");
    }
  };

  const handleDownload = async (userId) => {
    setAgreementLoading(true);
    try {
      const { data } = await instance.get(
        `/agreement/download-agreement/${userId}`
      );
      if (!data.pdf) return toast.error("PDF not found");

      const byteCharacters = atob(data.pdf.split(",")[1]);
      const byteNumbers = new Array(byteCharacters.length)
        .fill(0)
        .map((_, i) => byteCharacters.charCodeAt(i));
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `makkal-sevai-maiyam-franchise-Agreement.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setAgreementLoading(false);

    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  // Loading and error UI
  if (loading) return <div className="w-full h-full flex justify-center items-center">
    <Loading1 />
  </div>;
  if (error) return <p className="text-center text-red-500 mt-10">{error}</p>;
  if (!user)
    return <p className="text-center text-gray-500 mt-10">No users found.</p>;

  const visibleServices = showAll ? services : services.slice(0, 5);
  const hiddenCount = services.length - visibleServices.length;
  const expiry = new Date(user.expiry_date);
  const today = new Date();
  const diffDays = Math.max(
    0,
    Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
  );

  // ✅ Coordinates from DB
  const lat = user?.location_link?.lat
    ? parseFloat(user.location_link.lat)
    : 9.9663785;
  const lng = user?.location_link?.lng
    ? parseFloat(user.location_link.lng)
    : 76.3145333;

  return (
    <div
      key={user._id || user.centre_id}
      className="bg-white rounded-2xl p-4 sm:p-6 space-y-6 w-full overflow-hidden"
    >
      {/* ... all your other code unchanged ... */}
      {!(user.trainingScheduled) && (<div className="flex justify-end">
        <button onClick={() => { navigate("/schedule-training") }} className="px-2 py-1 cursor-pointer border border-[#22BCA6] text-[#22BCA6] font-medium rounded-lg bg-[#EEF8F7]">
          Schedule Training
        </button>
      </div>)}

      {/* User Info */}
      <div className="flex flex-col sm:flex-row sm:items-center items-center sm:justify-start justify-center gap-4 border-b border-gray-300 pb-4 uppercase text-center sm:text-left">        <div className="relative w-[90px] h-[90px]">
        <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center shadow-md ">
          <img
            src={user?.profile_pic ?? "/fallbackprofile.jpg"}
            alt={user?.name || "User"}
            className="w-[90px] h-[90px] rounded-full border-2 border-white object-cover"
          />
        </div>
        {verified && (
          <CheckBadgeIcon className='absolute top-[-1px] right-[-12px] w-7 h-7 text-[#593004] max-sm:w-6 max-sm:h-6' />
        )}
      </div>
        <div className="text-center sm:text-left">
          <h2 className="text-xl sm:text-2xl font-semibold flex items-center gap-2 text-gray-600">
            {user.name || "-"}
            <span
              className={`px-3 py-1 rounded-full text-xs sm:text-sm ${user.status === "active"
                ? "bg-green-500 text-white"
                : "bg-gray-400 text-white"
                }`}
            >
              {user.status || "-"}
            </span>
          </h2>
          <p className="px-3 py-1 bg-gray-100 text-xs text-gray-600 rounded-full mt-2 inline-block">
            ID: {user.centre_id || "-"}
          </p>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Side */}
        <div className="space-y-4 p-2 sm:p-4">
          {/* Contact Info */}
          <div className="space-y-2 p-2 flex flex-col gap-2">
            <div className="flex items-center justify-start ">
              <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500 flex items-center gap-2">
                Contact Information
              </h3>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 text-gray-600 text-sm sm:text-base">
              <MapPin size={16} className="mt-1 text-gray-400 flex-shrink-0" />
              <p>
                {user.location?.place}, {user.location?.district} <br />
                <span className="text-gray-400">{user.location?.state}</span>
              </p>
            </div>
            <p className="flex items-center gap-2 text-black text-sm sm:text-base">
              <Smartphone size={16} className="text-gray-500 flex-shrink-0" /> {user.mobile}
            </p>
            <p className="flex items-start gap-2 sm:gap-3 text-black text-sm sm:text-base break-words">
              <Mail size={16} className="text-gray-500 flex-shrink-0" /> {user.email}
            </p>
          </div>

          {/* Franchise Details */}
          <div className="space-y-2 p-2 flex flex-col gap-2">
            <div className="flex items-center justify-start">
              <h3 className="text-base sm:text-lg font-semibold uppercase text-gray-500 flex items-center gap-2">
                Franchise Details
              </h3>
            </div>
            <p className="flex items-center gap-2 sm:gap-3 text-gray-600 text-sm sm:text-base">
              <User size={18} color="#8e908f" /> BDO: <span className="font-semibold">{user.bdo?.name ?? ""}</span>
            </p>
            <p className="flex items-center gap-2 sm:gap-3 text-gray-600 text-sm sm:text-base">
              <IndianRupee size={18} color="#8e908f" /> Amount Paid: <span className="font-semibold">₹{user.franchise_fee}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Calendar size={16} color="#8e908f" />
              <span className="px-2 sm:px-4 py-2 bg-gray-200 text-xs sm:text-sm font-semibold text-gray-500 rounded-full">
                DOC: {new Date(user.created_at).toLocaleDateString()}
              </span>
              <span className="px-2 sm:px-4 py-2 bg-gray-200 text-xs sm:text-sm font-semibold text-gray-500 rounded-full">
                DOE: {new Date(user.expiry_date).toLocaleDateString()}
              </span>
            </div>
            <p className="flex items-center gap-2 sm:gap-3 text-gray-600 text-xs sm:text-sm">
              <Clock size={14} className="text-gray-400" />
              <span className=" text-pink-600 font-semibold">{diffDays} Days Remaining</span>
            </p>
            <div className="flex items-center gap-2 sm:gap-3 bg-gray-100 text-gray-700 rounded-lg text-xs sm:text-sm w-fit p-2">
              <Gift size={16} color="#593004" /> <span className="font-semibold">{user.remarks}</span>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="space-y-6 p-2 sm:p-4">
          {/* Active Services */}
          <div>
            <h3 className="text-lg font-semibold uppercase text-gray-500 mb-3">Active Services</h3>
            <div className="flex flex-wrap uppercase gap-2 max-w-full">
              {visibleServices.map((s, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-[#22C55D] text-white rounded-full text-xs flex items-center gap-1"
                >
                  <CircleCheckBig size={13} /> {s.name}
                </span>
              ))}
            </div>
            {!showAll && hiddenCount > 0 && (
              <div className="mt-2">
                <button
                  onClick={() => setShowAll(true)}
                  className="text-[#593004] text-xs sm:text-sm font-medium hover:underline cursor-pointer"
                >
                  +{hiddenCount} More
                </button>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className="text-lg font-semibold uppercase text-gray-500 mb-3">Quick Actions</h3>
            <div className="flex flex-col sm:flex-col gap-2 w-full">
              <button className="flex items-center justify-center sm:justify-start gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-md text-sm cursor-pointer w-full"
                onClick={
                  () => {
                    Click()
                    navigate('history')
                  }}
              >
                <History size={18} /> Recent Activity
              </button>
              {!HIDE_DOWNLOAD_CERTIFICATE && (
                <button onClick={downloadcetrificate} className="flex items-center gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-md text-sm cursor-pointer w-full">
                  <Download size={18} />
                  {certificateLoading ? (
                    <ClipLoader size={20} color="#fff" />
                  ) : (
                    "Download Certificate"
                  )}
                </button>
              )}
              <button className="flex items-center justify-center sm:justify-start gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-md text-sm cursor-pointer w-full"
                onClick={
                  () => {
                    Click()
                    navigate('resetpassword')
                  }}
              >
                <Key size={18} /> Change Password
              </button>
              <button className="flex items-center justify-center sm:justify-start gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-md text-sm cursor-pointer w-full"
                onClick={
                  () => {
                    Click()
                    navigate('changedp')
                  }}>
                <Image size={18} /> Change DP
              </button>
              {user.agreementSigned === true && user.agreement?.signature?.data &&
                <button className="flex items-center justify-center sm:justify-start gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-md text-sm cursor-pointer w-full"
                  onClick={() => handleDownload(user._id)}
                  disabled={agreementLoading}
                >
                  <FileText size={18} />
                  {agreementLoading ? (
                    <ClipLoader size={20} color="#fff" />
                  ) : (
                    "Download Agreement"
                  )}
                </button>}
              {user.trainingScheduled && (<button onClick={() => { navigate("training-history"); Click(); }} className="flex items-center justify-center sm:justify-start gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-md text-sm cursor-pointer w-full">
                <GraduationCap size={18} /> Training Status
              </button>)}
            </div>
          </div>
        </div>
      </div>

      {/* Location Section */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold uppercase text-gray-500">
              Location
            </h3>
            <button 
              onClick={() => setIsInfoModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 bg-teal-50 text-teal-600 rounded-full text-[10px] font-bold uppercase tracking-wider hover:bg-teal-100 transition-all cursor-pointer border border-teal-200 animate-pulse-subtle shadow-sm"
              title="How to update location?"
            >
              <Info size={14} className="animate-bounce-subtle" />
              How to Update?
            </button>
          </div>
          {user.location_link?.lat && user.location_link?.lng && (
            <button 
              onClick={() => {
                setMapLink("");
                setIsLocationModalOpen(true);
              }}
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 cursor-pointer"
            >
              <Pen size={12} /> Update My Location
            </button>
          )}
        </div>

        {user.location_link && user.location_link?.lat && user.location_link?.lng ? (
          <>
            <div className="w-full h-44 sm:h-52 md:h-60 bg-gray-200 rounded-lg overflow-hidden border border-gray-300 shadow-sm">
              <MapContainer
                center={[lat, lng]}
                zoom={18}
                scrollWheelZoom={false}
                className="w-full h-full"
              >
                <TileLayer
                  attribution='&copy; Google Maps'
                  url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                />
                <Marker position={[lat, lng]} icon={markerIcon}>
                  <Popup>
                    <div className="text-center">
                      <p className="font-bold text-teal-700">{user?.name || ""}</p>
                      <p className="text-xs text-gray-500">{user?.centre_id || ""}</p>
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </>
        ) : (
          <div className="w-full py-10 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-4">
            <div className="p-4 bg-teal-50 rounded-full text-teal-500">
              <MapPinPlus size={32} />
            </div>
            <div className="text-center">
              <p className="text-gray-600 font-medium">Franchise location not added yet</p>
              <p className="text-xs text-gray-400 max-w-[250px] mt-1 mx-auto">Add your Google Maps location to help customers find you easily</p>
            </div>
            <button 
              onClick={() => setIsLocationModalOpen(true)}
              className="mt-2 flex items-center justify-center gap-2 px-8 py-2.5 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 transition-all cursor-pointer shadow-md shadow-teal-500/20"
            >
              <Plus size={20} />
              Add My Franchise Location
            </button>
          </div>
        )}
      </div>

      {/* Location Update Modal */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-teal-500 p-6 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Globe size={24} />
                {user.location_link?.lat ? "Update Location" : "Add Location"}
              </h3>
              <button 
                onClick={() => setIsLocationModalOpen(false)}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600 ml-1">Google Maps Link</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input 
                      type="text"
                      value={mapLink}
                      onChange={(e) => {
                        setMapLink(e.target.value);
                        setResolvedCoords(null);
                      }}
                      placeholder="Paste Google Maps URL here..."
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all font-medium text-gray-700"
                    />
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-500">
                      <Globe size={18} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResolveLocation}
                    disabled={resolving || !mapLink.trim()}
                    className={`px-4 py-3 rounded-2xl text-xs font-bold uppercase transition-all shadow-sm flex items-center justify-center min-w-[80px]
                      ${resolving ? 'bg-gray-100 text-gray-400' : 'bg-teal-500 text-white hover:bg-teal-600 active:scale-95 cursor-pointer'}`}
                  >
                    {resolving ? "..." : "Locate"}
                  </button>
                </div>
                
                {resolvedCoords ? (
                  <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-2xl flex items-center justify-between animate-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center gap-2">
                      <div className="bg-green-500 text-white p-1 rounded-full">
                        <CheckBadgeIcon className="w-3 h-3" />
                      </div>
                      <span className="text-[11px] font-bold text-green-700">
                        Location Found: {resolvedCoords.lat}, {resolvedCoords.lng}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-green-600 bg-white px-2 py-0.5 rounded-lg border border-green-100 shadow-sm">
                      READY
                    </span>
                  </div>
                ) : (
                  <p className="text-[10px] text-gray-400 font-semibold mt-1 ml-2 italic leading-tight">
                    Example: https://maps.app.goo.gl/xxxx or https://www.google.com/maps/...
                  </p>
                )}
                
                <div className="flex items-center gap-4 my-3">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">OR</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={handleFetchLiveLocation}
                    disabled={isFetchingLocation}
                    className={`w-full py-3 rounded-2xl text-xs font-bold uppercase transition-all shadow-sm flex items-center justify-center gap-2
                      ${isFetchingLocation ? 'bg-gray-100 text-gray-400' : 'bg-[#FDF8F2] text-[#593004] border border-[#F3E5AB] hover:bg-amber-100 active:scale-[0.98] cursor-pointer'}`}
                  >
                    {isFetchingLocation ? (
                      <ClipLoader size={16} color="#9ca3af" />
                    ) : (
                      <MapPin size={16} />
                    )}
                    {isFetchingLocation ? "Fetching Location..." : "Use My Current Live Location"}
                  </button>
                  <p className="text-[10px] text-gray-400 font-medium text-center leading-tight">
                    <span className="text-orange-500 font-bold">Note:</span> Only use this if you are currently physically at your shop.
                  </p>
                </div>
              </div>

              <div className="bg-teal-50 p-4 rounded-2xl border border-teal-100 flex gap-3">
                <div className="text-teal-500 flex-shrink-0 mt-0.5">
                  <MapPinHouse size={18} />
                </div>
                <p className="text-xs text-teal-700 font-semibold leading-relaxed">
                  {resolvedCoords 
                    ? "Great! The location is resolved. You can now save it to your profile."
                    : "Go to Google Maps, find your shop, click \"Share\", and copy the link to paste here. Then click 'Locate' to verify."}
                </p>
              </div>

              <div className="flex gap-4 pt-2">
                <button 
                  onClick={handleUpdateLocation}
                  disabled={updatingLocation || !resolvedCoords}
                  className="flex-1 bg-teal-500 text-white font-bold py-3.5 rounded-2xl hover:bg-teal-600 shadow-lg shadow-teal-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:bg-gray-300 disabled:shadow-none"
                >
                  {updatingLocation ? "Saving..." : "Save Location"}
                </button>
                <button 
                  onClick={() => setIsLocationModalOpen(false)}
                  className="px-6 py-3.5 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* How-to-Update Info Modal */}
      {isInfoModalOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300 mb-0">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-teal-500 p-6 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Info size={24} />
                How to Update Your Location
              </h3>
              <button 
                onClick={() => setIsInfoModalOpen(false)}
                className="text-white/80 hover:text-white transition-colors cursor-pointer bg-white/10 p-2 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto max-h-[80vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center font-bold">1</div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Open <strong className="text-teal-700">Google Maps</strong> on your phone or computer and search for your franchise location.
                    </p>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center font-bold">2</div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Click the <strong className="text-teal-700">"Share"</strong> button on the location details panel.
                    </p>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center font-bold">3</div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Select <strong className="text-teal-700">"Copy link"</strong> to get the unique Google Maps URL.
                    </p>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center font-bold">4</div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Return to this page, click <strong className="text-teal-700">"Update My Location"</strong>, paste the link, and click <strong className="text-teal-700">"Locate"</strong>.
                    </p>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 shadow-inner">
                  <img 
                    src="/google_maps_guide.png" 
                    alt="How to share Google Maps location" 
                    className="w-full h-auto rounded-2xl shadow-lg border border-white"
                  />
                  <p className="text-[10px] text-center text-gray-400 mt-4 font-medium uppercase tracking-wider">Visual Guide: Sharing on Mobile</p>
                </div>
              </div>

              <div className="mt-10 p-6 bg-teal-50 rounded-3xl border border-teal-100 flex gap-4">
                <div className="bg-teal-500 text-white p-2 rounded-xl h-fit">
                  <MapPin size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-teal-900 text-sm">Why is this important?</h4>
                  <p className="text-xs text-teal-700 leading-relaxed">
                    Setting your precise location helps customers find you easily through our interactive directory and provides them with accurate directions.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setIsInfoModalOpen(false)}
                className="w-full mt-8 bg-teal-500 text-white font-bold py-4 rounded-2xl hover:bg-teal-600 shadow-lg shadow-teal-500/20 transition-all active:scale-[0.98] cursor-pointer"
              >
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* other details */}
      <div className="px-2 sm:px-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 py-4 sm:py-6">
        <h3 className="text-lg font-semibold mb-2 uppercase text-gray-500 col-span-2">
          Other details
        </h3>
        {user.secondary_mobile && (<p className="flex items-start gap-2 text-gray-600 text-sm sm:text-base break-words">
          <Phone size={16} className="text-gray-500 flex-shrink-0" />Secondary Mobile : {user.secondary_mobile}
        </p>)}
        {user.maxLogins && (<p className="flex items-start gap-2 text-gray-600 text-sm sm:text-base break-words">
          <LogIn size={16} className="text-gray-500 flex-shrink-0" />Maximum Logins : {user.maxLogins}
        </p>)}
        {user.address && (<p className="flex items-start gap-2 text-gray-600 text-sm sm:text-base break-words">
          <MapPinHouse size={16} className="text-gray-500 flex-shrink-0" />Address : {user.address}
        </p>)}
        {user.proof && user.proof?.type && user.proof?.data && (<p className="flex items-start gap-2 text-gray-600 text-sm sm:text-base break-words">
          <ShieldPlus size={16} className="text-gray-500 flex-shrink-0" />{user.proof?.type} : {user.proof?.data}
        </p>)}
      </div>
    </div>
  );
};

export default Userprofile;
