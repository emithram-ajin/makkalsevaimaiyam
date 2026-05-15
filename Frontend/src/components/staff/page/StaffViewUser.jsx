import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../user/api/axios";
import { 
  MapPin, Smartphone, Mail, SquarePen, BadgeCheck, CircleCheckBig, 
  Plus, History, Edit, MessageSquare, RefreshCw, IndianRupee, 
  Calendar, Clock, Gift, User, X, Phone, Pen, LogIn, MapPinHouse, 
  ShieldPlus, Trash2, StickyNote, Eye, ArrowLeft
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loading1 } from "../utils/Constants";
import { toast } from "react-toastify";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";

// Fix Leaflet marker icon issue
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const StaffViewUser = () => {
  const { id: userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [services, setServices] = useState([]);
  const [isServicesOpen, setIsServicesOpen] = useState(false);

  const fetchUser = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/user/get/${userId}`);
      if (res.data.success) {
        setUser(res.data.user);
        setServices(res.data.user.active_services?.map(s => ({
          name: s.service_name,
          date: s.createdAt ? new Date(s.createdAt).toISOString().split("T")[0] : ""
        })) || []);
      }
    } catch (err) {
      setError("Failed to load user data");
      toast.error(err.response?.data?.message || "Error fetching user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userId]);

  if (loading) return <Loading1 />;
  if (error || !user) return <div className="text-center py-10 text-red-500">{error || "User not found"}</div>;

  const lat = user.location_link?.lat ? parseFloat(user.location_link.lat) : 9.9663;
  const lng = user.location_link?.lng ? parseFloat(user.location_link.lng) : 76.3145;

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex items-center gap-4">
            <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 border-white shadow-sm overflow-hidden">
                    <img 
                        src={user.cloudinaryProfileUrl || "/images/fallbackprofile.jpg"} 
                        alt={user.name} 
                        className="w-full h-full object-cover"
                    />
                </div>
                {user.verification && (
                    <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm z-10">
                        <CheckBadgeIcon className="w-6 h-6 text-blue-500" />
                    </div>
                )}
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-800 uppercase tracking-tight">{user.name}</h1>
              <p className="text-sm font-bold text-gray-400">ID: {user.centre_id}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
            <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
                user.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            }`}>
                {user.status}
            </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Basic Info */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 space-y-6">
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-2">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg"><Mail size={18} className="text-indigo-600" /></div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Email</p>
                  <p className="text-gray-700 font-medium">{user.email || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-emerald-50 rounded-lg"><Smartphone size={18} className="text-emerald-600" /></div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Mobile</p>
                  <p className="text-gray-700 font-medium">{user.mobile || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 md:col-span-2">
                <div className="p-2 bg-amber-50 rounded-lg"><MapPin size={18} className="text-amber-600" /></div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Location</p>
                  <p className="text-gray-700 font-medium">
                    {(user.location?.place && user.location?.place !== "N/A" ? user.location.place + ", " : "") + 
                     (user.location?.district && user.location?.district !== "N/A" ? user.location.district + ", " : "") + 
                     (user.location?.state && user.location?.state !== "N/A" ? user.location.state : "N/A")}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 space-y-6">
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-2">Franchise Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg"><BadgeCheck size={18} className="text-blue-600" /></div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">BDO</p>
                  <p className="text-gray-700 font-medium">{user.bdo?.name || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-50 rounded-lg"><Calendar size={18} className="text-purple-600" /></div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Created On</p>
                  <p className="text-gray-700 font-medium">{user.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-rose-50 rounded-lg"><Clock size={18} className="text-rose-600" /></div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Expiry Date</p>
                  <p className="text-gray-700 font-medium">{user.expiry_date ? new Date(user.expiry_date).toLocaleDateString() : "N/A"}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Map Section - Full Width */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 space-y-4">
        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Location View (Satellite)</h3>
        <div className="h-[450px] w-full rounded-2xl overflow-hidden border border-gray-100 shadow-inner">
          <MapContainer center={[lat, lng]} zoom={18} className="h-full w-full">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            />
            <Marker position={[lat, lng]} icon={markerIcon}>
              <Popup>{user.name}</Popup>
            </Marker>
          </MapContainer>
        </div>
      </section>
    </div>
  );
};

export default StaffViewUser;
