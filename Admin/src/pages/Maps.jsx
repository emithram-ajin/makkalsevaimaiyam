import React, { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, LayersControl, LayerGroup } from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "../api/axios";
import { toast } from "react-toastify";
import markerIcon from "leaflet/dist/images/marker-icon.png";

import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Default marker icon
const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// ✅ Function to create circular profile markers
const createProfileIcon = (user) => {
  const imageUrl = user.cloudinaryProfileUrl 
    ? user.cloudinaryProfileUrl.replace("/upload/", "/upload/w_100,h_100,c_thumb/")
    : "/images/fallbackprofile.jpg";
    
  const borderColor = user.status === 'active' 
    ? '#22C55D' // Green
    : user.status === 'new' 
    ? '#EAB308' // Yellow
    : '#9CA3AF'; // Gray
  
  const isNew = user.status === 'new';
  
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

function UserMap() {
  const [locations, setLocations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await api.get("/user/get-map-data");
        const data = response.data;
        if (data.success && Array.isArray(data.locations)) {
          setLocations(data.locations);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchLocations();
  }, []);

  // ✅ Multi-stage Filtering (Status + Search)
  const filteredLocations = useMemo(() => {
    let result = locations;
    if (statusFilter !== "all") {
      result = result.filter(u => u.status === statusFilter);
    }
    if (searchTerm.trim()) {
      const s = searchTerm.toLowerCase();
      result = result.filter((user) => {
        const mobileMatch = user.mobile?.toString().toLowerCase().includes(s);
        const centreMatch = user.centre_id?.toString().toLowerCase().includes(s);
        const placeMatch = user.location?.place?.toLowerCase().includes(s);
        const districtMatch = user.location?.district?.toLowerCase().includes(s);
        return mobileMatch || centreMatch || placeMatch || districtMatch;
      });
    }
    return result;
  }, [locations, searchTerm, statusFilter]);

  const getMapCenter = () => {
    if (filteredLocations.length > 0 && searchTerm.trim()) {
      const u = filteredLocations[0];
      return [parseFloat(u.location_link.lat), parseFloat(u.location_link.lng)];
    }
    return [11.1271, 78.6569];
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", padding: "20px", boxSizing: "border-box" }}>
      {/* ✅ Filters Row */}
      <div style={{ 
        marginBottom: "20px", display: "flex", flexDirection: "row", flexWrap: "wrap", 
        alignItems: "center", justifyContent: "center", gap: "20px", width: "100%", maxWidth: "1200px" 
      }}>
        <div style={{ position: "relative", flex: "1", maxWidth: "400px", minWidth: "280px" }}>
          <input
            type="text"
            placeholder="Search Place, District, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: "12px 16px", width: "100%", border: "2px solid #e5e7eb", borderRadius: "12px", fontSize: "14px", outline: "none", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}
          />
        </div>

        <div style={{ display: "flex", background: "#f3f4f6", padding: "4px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
          {["all", "active", "new", "inactive"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                padding: "8px 16px", borderRadius: "10px", fontSize: "12px", fontWeight: "700", textTransform: "uppercase",
                cursor: "pointer", transition: "all 0.2s", border: "none",
                background: statusFilter === status ? "white" : "transparent",
                color: statusFilter === status ? "#111827" : "#6b7280",
                boxShadow: statusFilter === status ? "0 2px 4px rgba(0,0,0,0.1)" : "none"
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* ✅ Map Section */}
      <div style={{ position: "relative", width: "100%", maxWidth: "1200px" }}>
        {/* Floating Stats Card */}
        <div style={{
          position: "absolute", top: "20px", right: "60px", zIndex: 1000,
          background: "rgba(255, 255, 255, 0.9)", backdropFilter: "blur(10px)",
          padding: "15px", borderRadius: "16px", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
          border: "1px solid rgba(255, 255, 255, 0.5)", minWidth: "150px"
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22C55D" }}></div>
                <span style={{ fontSize: "11px", fontWeight: "600", color: "#4B5563" }}>Active</span>
              </div>
              <span style={{ fontSize: "11px", fontWeight: "700" }}>{locations.filter(u => u.status === 'active').length}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#EAB308" }}></div>
                <span style={{ fontSize: "11px", fontWeight: "600", color: "#4B5563" }}>New</span>
              </div>
              <span style={{ fontSize: "11px", fontWeight: "700" }}>{locations.filter(u => u.status === 'new').length}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#9CA3AF" }}></div>
                <span style={{ fontSize: "11px", fontWeight: "600", color: "#4B5563" }}>Inactive</span>
              </div>
              <span style={{ fontSize: "11px", fontWeight: "700" }}>{locations.filter(u => u.status === 'inactive').length}</span>
            </div>
            <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: "8px", marginTop: "4px", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: "11px", fontWeight: "800", color: "#111827" }}>Visible</span>
              <span style={{ fontSize: "11px", fontWeight: "900", color: "#593004" }}>{filteredLocations.length}</span>
            </div>
          </div>
        </div>

        <MapContainer
          key={`${getMapCenter().join(",")}-${searchTerm}-${statusFilter}`}
          center={getMapCenter()}
          zoom={searchTerm && filteredLocations.length > 0 ? 13 : 7}
          style={{ height: "calc(100vh - 250px)", minHeight: "500px", width: "100%", borderRadius: "20px", overflow: "hidden", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)", border: "1px solid #f3f4f6" }}
          scrollWheelZoom={true}
        >
          <LayersControl position="topright">
            <LayersControl.BaseLayer name="Google Streets">
              <TileLayer 
                url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" 
                attribution='&copy; Google Maps' 
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer checked name="Google Hybrid">
              <TileLayer 
                url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}" 
                attribution='&copy; Google Maps' 
              />
            </LayersControl.BaseLayer>
          </LayersControl>

          {filteredLocations.map((user, index) => {
            if (user.location_link?.lat && user.location_link?.lng) {
              return (
                <Marker key={user._id || index} position={[parseFloat(user.location_link.lat), parseFloat(user.location_link.lng)]} icon={createProfileIcon(user)}>
                  <Popup className="custom-map-popup">
                    <div className="p-1 flex flex-col items-center text-center">
                      <img src={user.cloudinaryProfileUrl ? user.cloudinaryProfileUrl.replace("/upload/", "/upload/w_100,h_100,c_thumb/") : "/images/fallbackprofile.jpg"} className="w-12 h-12 rounded-full mb-2 border-2 border-gray-100 shadow-sm" alt={user.name} />
                      <strong className="text-sm block">{user.name}</strong>
                      <span className="text-xs text-gray-500">{user.centre_id}</span>
                      <span className="text-xs text-[#593004] font-medium block mt-1">{user.mobile}</span>
                      <div className="mt-2 flex items-center gap-1">
                         <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: user.status === 'active' ? '#22C55D' : user.status === 'new' ? '#EAB308' : '#9CA3AF' }}></span>
                         <span className="text-[10px] uppercase font-bold text-gray-600">{user.status}</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            }
            return null;
          })}
        </MapContainer>
      </div>
    </div>
  );
}

export default UserMap;
