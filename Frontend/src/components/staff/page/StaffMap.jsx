import React, { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, LayersControl } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "../../user/api/axios";
import { toast } from "react-toastify";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Default marker icon setup
const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const createProfileIcon = (user) => {
  if (!user) {
    return L.divIcon({
      className: 'custom-profile-marker',
      html: `
        <div style="
          width: 45px; 
          height: 45px; 
          border-radius: 50%; 
          border: 3px solid #9CA3AF; 
          overflow: hidden; 
          background: white;
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <img src="/images/fallbackprofile.jpg" style="width: 100%; height: 100%; object-fit: cover;" />
        </div>
      `,
      iconSize: [45, 45],
      iconAnchor: [22, 45],
      popupAnchor: [0, -45]
    });
  }

  const imageUrl = user.cloudinaryProfileUrl
    ? user.cloudinaryProfileUrl.replace("/upload/", "/upload/w_100,h_100,c_thumb/")
    : "/images/fallbackprofile.jpg";

  const borderColor = user.status === 'active'
    ? '#22C55D' 
    : user.status === 'new' 
    ? '#EAB308' 
    : '#9CA3AF';
  
  return L.divIcon({
    className: 'custom-profile-marker',
    html: `
      <div style="
        width: 45px; 
        height: 45px; 
        border-radius: 50%; 
        border: 3px solid ${borderColor}; 
        overflow: hidden; 
        background: white;
        box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      " onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'">
        <img src="${imageUrl}" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
    `,
    iconSize: [45, 45],
    iconAnchor: [22, 45],
    popupAnchor: [0, -45]
  });
};

const StaffMap = () => {
  const [locations, setLocations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await api.get("/user/get-map-data");
        if (response.data.success) {
          const nextLocations = Array.isArray(response.data.locations) ? response.data.locations.filter(Boolean) : [];
          setLocations(nextLocations);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchLocations();
  }, []);

  const filteredLocations = useMemo(() => {
    let result = Array.isArray(locations) ? locations.filter(Boolean) : [];
    if (statusFilter !== "all") {
      result = result.filter(u => u.status === statusFilter);
    }
    if (searchTerm.trim()) {
      const s = searchTerm.toLowerCase();
      result = result.filter((user) => {
        const nameMatch = user.name?.toLowerCase().includes(s);
        const mobileMatch = user.mobile?.toString().toLowerCase().includes(s); // Searchable but hidden in popup
        const centreMatch = user.centre_id?.toString().toLowerCase().includes(s);
        const placeMatch = user.location?.place?.toLowerCase().includes(s);
        const districtMatch = user.location?.district?.toLowerCase().includes(s);
        return nameMatch || mobileMatch || centreMatch || placeMatch || districtMatch;
      });
    }
    return result.filter((u) => {
      const lat = parseFloat(u?.location_link?.lat);
      const lng = parseFloat(u?.location_link?.lng);
      return Number.isFinite(lat) && Number.isFinite(lng);
    });
  }, [locations, searchTerm, statusFilter]);

  const getMapCenter = () => {
    if (filteredLocations.length > 0 && searchTerm.trim()) {
      const u = filteredLocations[0];
      const lat = parseFloat(u?.location_link?.lat);
      const lng = parseFloat(u?.location_link?.lng);
      if (Number.isFinite(lat) && Number.isFinite(lng)) return [lat, lng];
    }
    return [11.1271, 78.6569];
  };

  return (
    <div className="w-full flex flex-col items-center p-1 md:p-5 box-border bg-white rounded-3xl shadow-sm border border-gray-100 min-h-[calc(100vh-100px)]">

      {/* Search & Filters */}
      <div className="w-full max-w-7xl flex flex-wrap items-center justify-between gap-5 mb-6 px-4">
        <div className="relative flex-1 max-w-md min-w-[280px]">
          <input
            type="text"
            placeholder="Search Name, ID, Place, Phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-sm transition-all"
          />
        </div>

        <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100 shadow-inner">
          {["all", "active", "new", "inactive"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-5 py-2 rounded-xl text-xs font-bold uppercase transition-all
                ${statusFilter === status ? 'bg-white text-teal-600 shadow-md ring-1 ring-black/5' : 'text-gray-400 hover:text-gray-600'}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Map Container */}
      <div className="relative w-full max-w-7xl flex-1 px-4 mb-4">
        {/* Legend Overlay */}
        <div className="absolute top-5 right-20 z-[1000] bg-white/80 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white/50 min-w-[150px] hidden md:block">
          <div className="flex flex-col gap-2.5">
            {[
              { label: 'Active', color: '#22C55D', count: locations.filter(u => u.status === 'active').length },
              { label: 'New', color: '#EAB308', count: locations.filter(u => u.status === 'new').length },
              { label: 'Inactive', color: '#9CA3AF', count: locations.filter(u => u.status === 'inactive').length }
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full shadow-sm" style={{ background: item.color }}></div>
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">{item.label}</span>
                </div>
                <span className="text-[11px] font-black text-gray-900">{item.count}</span>
              </div>
            ))}
            <div className="border-t border-gray-100 pt-2.5 mt-1 flex justify-between">
              <span className="text-[11px] font-black text-gray-400 uppercase">Visible</span>
              <span className="text-[11px] font-black text-teal-600 tracking-wider">{filteredLocations.length}</span>
            </div>
          </div>
        </div>

        <MapContainer
          key={`${getMapCenter().join(",")}-${searchTerm}-${statusFilter}`}
          center={getMapCenter()}
          zoom={searchTerm && filteredLocations.length > 0 ? 13 : 7}
          className="h-[calc(100vh-320px)] min-h-[500px] w-full rounded-[32px] overflow-hidden shadow-2xl border border-gray-100"
          scrollWheelZoom={true}
        >
          <LayersControl position="topright">
            <LayersControl.BaseLayer name="Google Streets">
              <TileLayer url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" attribution="&copy; Google Maps" />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer checked name="Google Hybrid">
              <TileLayer url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}" attribution="&copy; Google Maps" />
            </LayersControl.BaseLayer>
          </LayersControl>

          {filteredLocations.map((user, index) => (
            <Marker
              key={user?._id || index}
              position={[parseFloat(user?.location_link?.lat), parseFloat(user?.location_link?.lng)]}
              icon={createProfileIcon(user)}
            >
              <Popup className="custom-map-popup">
                <div className="p-1 flex flex-col items-center text-center">
                  <div className="relative mb-3">
                    <img 
                      src={user?.cloudinaryProfileUrl ? user.cloudinaryProfileUrl.replace("/upload/", "/upload/w_100,h_100,c_thumb/") : "/images/fallbackprofile.jpg"} 
                      className="w-14 h-14 rounded-full border-2 border-white shadow-lg object-cover" 
                      alt={user?.name || "User"} 
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm" style={{ background: user?.status === 'active' ? '#22C55D' : user?.status === 'new' ? '#EAB308' : '#9CA3AF' }}></div>
                  </div>
                  <strong className="text-[15px] text-gray-800 font-black tracking-tight block leading-tight">{user?.name || "Unknown"}</strong>
                  <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-0.5">{user?.centre_id || ""}</span>
                  
                  {/* MOBILE NUMBER HIDDEN FOR STAFF PRIVACY */}
                  
                  <div className="mt-3.5 px-4 py-1.5 bg-gray-50 rounded-full border border-gray-100 flex items-center gap-2">
                     <span className="text-[9px] uppercase font-black text-gray-500 tracking-widest">{user?.status || "unknown"}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default StaffMap;
