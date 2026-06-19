import React, { useState, useEffect } from "react";
import WelcomeContainer from "../components/WelcomeContainer";
import AvailableService from "./AvailableService";
import instance from "../api/axios.js";
import { toast } from "react-toastify";
import { MapPin, MapPinHouse, X, CheckCircle, AlertTriangle } from "lucide-react";
import { ClipLoader } from "react-spinners";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showExpiryAlert, setShowExpiryAlert] = useState(false);
  const [expiryDays, setExpiryDays] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await instance.get("/user/current-user");
        const currentUser = res.data.user;
        if (currentUser) {
          setUser(currentUser);

          // Expiration alert check
          if (currentUser.expiry_date) {
            const expiry = new Date(currentUser.expiry_date);
            const today = new Date();
            const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const expiryMidnight = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
            const diffTime = expiryMidnight - todayMidnight;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            const alerted = sessionStorage.getItem("expiryAlertShown");

            if ((diffDays === 3 || diffDays === 1 || diffDays === 0) && !alerted) {
              setExpiryDays(diffDays);
              setShowExpiryAlert(true);
              return; // Do not check/show location prompt if showing expiry warning
            }
          }

          // Check if user has NO location set and hasn't been prompted this session
          const hasLocation = currentUser.location_link?.lat && currentUser.location_link?.lng;
          const prompted = sessionStorage.getItem("locationPromptShown");

          if (!hasLocation && !prompted) {
            setShowPrompt(true);
          }
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };

    fetchUser();
  }, []);

  const handleCloseExpiryAlert = () => {
    sessionStorage.setItem("expiryAlertShown", "true");
    setShowExpiryAlert(false);

    // Check if user has NO location set and hasn't been prompted this session
    const hasLocation = user?.location_link?.lat && user?.location_link?.lng;
    const prompted = sessionStorage.getItem("locationPromptShown");

    if (!hasLocation && !prompted) {
      setShowPrompt(true);
    }
  };

  const handleClosePrompt = () => {
    sessionStorage.setItem("locationPromptShown", "true");
    setShowPrompt(false);
  };

  const handleFetchLiveLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsFetchingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const payload = {
            location_link: {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
          };

          await instance.put(`/user/update/${user._id}`, payload);
          setIsSuccess(true);

        } catch (err) {
          console.error("Update error:", err);
          toast.error("Failed to save location. Please try again.");
        } finally {
          setIsFetchingLocation(false);
        }
      },
      (error) => {
        console.error("Error fetching location:", error);
        setLocationError(error.code);

        if (error.code === error.PERMISSION_DENIED) {
          toast.error("Location access denied by browser.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          toast.error("Device location is turned off.");
        } else if (error.code === error.TIMEOUT) {
          toast.error("Location request timed out.");
        } else {
          toast.error("An unknown error occurred while fetching location.");
        }
        setIsFetchingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="bg-gray-50 relative">
      <WelcomeContainer />
      <AvailableService />

      {/* Expiry Alert Modal */}
      {showExpiryAlert && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 flex justify-between items-center relative overflow-hidden">
              <div className="absolute -right-4 -top-4 text-white/20">
                <AlertTriangle size={100} />
              </div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2 relative z-10">
                <AlertTriangle size={24} />
                Subscription Warning
              </h3>
            </div>

            <div className="p-8 space-y-6 text-center">
              <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle size={40} className="animate-pulse text-red-500" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-gray-800 mb-2">
                  {expiryDays === 0 ? "Subscription Expiring Today!" : `Subscription Expiring in ${expiryDays} Days`}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {expiryDays === 0
                    ? "Today is the last day of your franchise subscription! Please renew immediately to keep your franchise services active."
                    : `Your franchise subscription will expire in ${expiryDays} days. Please renew to avoid any service interruption.`}
                </p>
              </div>

              <button
                onClick={handleCloseExpiryAlert}
                className="w-full py-3.5 bg-blue-500 text-white font-bold rounded-2xl hover:bg-blue-600 active:scale-[0.98] transition-all shadow-md cursor-pointer"
              >
                Okay, I understand
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Location Prompt Modal */}
      {showPrompt && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-blue-500 p-6 flex justify-between items-center relative overflow-hidden">
              <div className="absolute -right-4 -top-4 text-white/20">
                <MapPinHouse size={100} />
              </div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2 relative z-10">
                <MapPin size={24} />
                Set Your Shop Location
              </h3>
              <button
                onClick={handleClosePrompt}
                disabled={isFetchingLocation}
                className="text-white/80 hover:text-white transition-colors cursor-pointer relative z-10 disabled:opacity-50"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {isSuccess ? (
                <div className="text-center py-6 animate-in zoom-in duration-500">
                  <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <CheckCircle size={40} />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Location Saved!</h4>
                  <p className="text-sm text-gray-600 mb-6 px-4">
                    Your franchise location has been successfully fetched and updated.
                  </p>
                  <button
                    onClick={handleClosePrompt}
                    className="w-full py-3.5 bg-blue-500 text-white font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-md active:scale-[0.98]"
                  >
                    Go to Dashboard
                  </button>
                </div>
              ) : (
                <>
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-teal-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MapPinHouse size={32} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-800">Welcome to your Dashboard!</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      We noticed you haven't set your franchise location yet. Are you currently physically at your shop?
                    </p>
                  </div>

                  <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
                    <p className="text-xs text-orange-800 text-center font-medium">
                      If you are currently at your shop, we can quickly fetch your location now so customers can find you.
                    </p>
                  </div>

                  {locationError && (
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200 animate-in slide-in-from-top-2">
                      <h5 className="text-red-800 font-bold text-sm mb-1">
                        {locationError === 1 ? "Browser Permission Denied" : "Location Unavailable"}
                      </h5>
                      <p className="text-xs text-red-700 leading-relaxed mb-2">
                        {locationError === 1
                          ? "Please click the lock/settings icon in your browser's URL bar, change Location to 'Allow', and try again."
                          : "We couldn't reach your device's GPS. Please ensure Location/GPS is turned ON in your system settings, or check your browser permissions, then try again."}
                      </p>
                      <div className="flex items-center gap-2 mb-2 bg-white/50 p-2 rounded-lg border border-red-100">
                        <span className="text-xs font-semibold text-red-800">
                          💡 Tip: You can also add your location manually using a Google Maps link from your User Profile.
                        </span>
                      </div>
                      <button
                        onClick={() => setLocationError(null)}
                        className="text-[10px] uppercase font-bold text-red-600 hover:text-red-800 underline"
                      >
                        Try Again
                      </button>
                    </div>
                  )}

                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={handleFetchLiveLocation}
                      disabled={isFetchingLocation}
                      className={`w-full py-3.5 rounded-2xl text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2
                        ${isFetchingLocation ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600 active:scale-[0.98] cursor-pointer'}`}                    >
                      {isFetchingLocation ? (
                        <ClipLoader size={18} color="#9ca3af" />
                      ) : (
                        <MapPin size={18} />
                      )}
                      {isFetchingLocation ? "Fetching Location..." : "Yes, I'm at the shop (Fetch Now)"}
                    </button>

                    <button
                      onClick={handleClosePrompt}
                      disabled={isFetchingLocation}
                      className="w-full py-3.5 bg-gray-50 text-gray-500 font-bold rounded-2xl hover:bg-gray-100 hover:text-gray-700 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                    >
                      No, I'll do it later
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
