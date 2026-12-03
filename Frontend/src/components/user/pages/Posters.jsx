import React, { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { t } from "i18next";
import { toast } from "react-toastify";

function Posters() {
  const [activeTab, setActiveTab] = useState("");
  const [posters, setPosters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  // Fetch categories
  useEffect(() => {
    api
      .get("/postercategory")
      .then((res) => {
        setCategories(res.data);
        if (res.data.length > 0) setActiveTab(res.data[0].name);
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  // Fetch posters
  useEffect(() => {
    const fetchPosters = async () => {
      try {
        const res = await api.get("/posters");
        if (res.data.success && res.data.data.length > 0) {
          setPosters(res.data.data);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPosters();
  }, []);

  const filteredPosters = useMemo(
    () =>
      posters
        .filter((p) => p.category === activeTab)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [posters, activeTab]
  );


  const handleDownload = async (posterId) => {
    try {
      setDownloadingId(posterId);
      const userId = localStorage.getItem('userId')
      const response = await api.get(
        `/poster/full/${posterId}?userId=${userId}`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `poster-${posterId}.png`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl overflow-hidden h-[95vh]">
      {/* Header */}
      <div className="px-10 pt-8 pb-6">
        <div className="border-b border-amber-200">
          <h2 className="text-3xl font-semibold p-6 text-[#593004] text-center">
            Download Notification Posters
          </h2>
          <div className="flex justify-center">
            <div className="w-52 h-1 bg-[#FFC107]"></div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-4 flex items-center justify-center gap-3">
        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => setActiveTab(cat.name)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-shadow shadow-sm cursor-pointer  ${activeTab === cat.name
              ? "bg-[#593004] text-[#FFC107]"
              : "bg-amber-50 text-[#593004] border border-amber-200"
              }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Posters Grid */}
      <div className="px-8 py-8 max-h-[70vh] overflow-auto hide-scrollbar">
        {filteredPosters.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {filteredPosters.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-lg shadow-sm flex flex-col overflow-hidden"
              >
                <div className="p-2">
                  <div className="rounded-lg overflow-hidden bg-gray-50">
                    <img
                      src={p.imageUrl || ""}
                      alt={p.title}
                      loading="lazy"
                      className="w-full object-cover block"
                    />
                  </div>
                </div>
                <div className="px-4 pb-2 pt-0 flex-1 flex flex-col justify-end">
                  <div className="text-ms text-[#593004] font-medium text-center mb-3">
                    {p.title}
                  </div>
                  <button
                    onClick={() => handleDownload(p._id)}
                    disabled={downloadingId === p._id}
                    className="block text-center bg-[#593004] hover:bg-[#422303] text-[#FFC107] rounded-md px-4 py-2 font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {downloadingId === p._id ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Downloading..
                      </span>
                    ) : (
                      "Download"
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : loading ? (
          <div className="flex justify-center items-center py-4">
            <div className="w-10 h-10 border-2 border-[#593004] border-t-transparent rounded-full animate-spin"></div>
          </div>) : (
          <p className="text-center text-gray-600">No posters available</p>
        )}
      </div>
    </div>
  );
}

export default Posters;
