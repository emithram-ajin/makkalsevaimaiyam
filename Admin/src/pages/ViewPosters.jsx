import React, { useState, useEffect, useMemo } from "react";
import api from "../api/axios"
import { Pencil, Trash, Upload } from "lucide-react";
import { toast } from "react-toastify"

function ViewPosters() {
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("");
  const [posters, setPosters] = useState([]);

  // modals
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingPoster, setEditingPoster] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [posterToDelete, setPosterToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);


  useEffect(() => {
    api
      .get("/postercategory")
      .then((res) => {
        setCategories(res.data);
        // set default activeTab as first category
        if (res.data.length > 0) {
          setActiveTab(res.data[0].name);
        }
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, []);

  // ✅ Fetch posters
  useEffect(() => {
    setLoading(true);
    api
      .get("/posters")
      .then((res) => {
        if (res.data.success) setPosters(res.data.data);
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
  }, []);

  // ✅ Filter by selected category
  const filteredPosters = useMemo(
    () => posters.filter((poster) => poster.category === activeTab),
    [posters, activeTab]
  );

  // ... keep your handleUpdatePoster + handleDeletePoster logic unchanged ...
  const handleUpdatePoster = async () => {
    try {
      if (!newTitle.trim()) {
        toast.warn("Please enter a title before updating.");
        return;
      }

      // ✅ Validate file size if a new image is selected
      if (newImage && newImage.size > 10 * 1024 * 1024) {
        toast.warn("File too large! Please upload an image under 10 MB.");
        return;
      }
      const formData = new FormData();
      formData.append("title", newTitle);
      if (newImage) {
        formData.append("image", newImage); // IMPORTANT: "image" matches upload.single("image")
      }

      const res = await api.put(
        `/posters/${editingPoster._id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res.data.success) {
        // ✅ Update posters state locally so UI feels instant
        setPosters((prev) =>
          prev.map((p) =>
            p._id === editingPoster._id
              ? {
                ...p,
                title: newTitle,
                imageUrl: newImage ? URL.createObjectURL(newImage) : p.imageUrl,
              }
              : p
          )
        );

        setIsEditOpen(false); // close popup
        toast.success("Poster updated successfully!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleDeletePoster = async () => {
    try {
      if (!posterToDelete) return;

      setDeleting(true);
      const res = await api.delete(`/posters/${posterToDelete._id}`);

      if (res.data.success) {
        setPosters((prev) => prev.filter((p) => p._id !== posterToDelete._id));
        setIsDeleteOpen(false);
        setPosterToDelete(null);
        toast.success("Poster deleted successfully!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setDeleting(false);
    }
  };


  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <h2 className="text-2xl font-bold text-gray-800">View All Posters</h2>
      <p className="text-gray-500 my-6">
        View your <span className="font-semibold">{activeTab}</span> Posters
      </p>

      {/* ✅ Dynamic Tabs */}
      <div className="flex space-x-3 mb-6 overflow-x-auto pb-2 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setActiveTab(cat.name)}
            className={`px-5 py-2 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${activeTab === cat.name
              ? "bg-[#593004] text-[#FFC107]"
              : "bg-amber-100 text-[#593004]"
              }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Posters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {loading ? (
          <p className="text-center text-gray-500 col-span-full py-12">Loading posters...</p>
        ) : filteredPosters.length > 0 ? (
          filteredPosters.map((poster) => (
            <div key={poster._id} className="bg-white shadow-md rounded-2xl overflow-hidden flex flex-col border border-gray-100 hover:shadow-lg transition-shadow duration-200 h-full">
              {/* Poster Image */}
              <div className="relative w-full aspect-[4/5] bg-gray-50 overflow-hidden">
                <img 
                  src={poster.imageUrl} 
                  alt={poster.title || "Poster"} 
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" 
                />
              </div>
              
              {/* Poster Title */}
              <div className="p-3 flex-grow flex flex-col justify-between">
                <h3 className="text-gray-800 text-center font-bold text-sm line-clamp-2 mb-3">
                  {poster.title}
                </h3>
                
                {/* Actions */}
                <div className="flex gap-2 mt-auto">
                  <button
                    className="flex-1 flex items-center justify-center gap-1 bg-[#593004] hover:opacity-90 text-white py-1.5 px-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-sm"
                    onClick={() => {
                      setEditingPoster(poster);
                      setNewTitle(poster.title);
                      setIsEditOpen(true);
                    }}
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    className="flex-1 flex items-center justify-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors border border-red-200"
                    onClick={() => {
                      setPosterToDelete(poster);
                      setIsDeleteOpen(true);
                    }}
                  >
                    <Trash size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 col-span-full text-center py-12">
            No posters found in {activeTab} category
          </p>
        )}
      </div>

      {/* Edit Modal (Outside Grid) */}
      {isEditOpen && editingPoster && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md border border-gray-100 relative mx-4">
            <button
              onClick={() => { setIsEditOpen(false); setNewImage(null); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer text-lg"
            >
              ✖
            </button>

            <h2 className="text-xl font-bold text-center text-[#593004] mb-6 pb-2 border-b border-amber-200">
              Edit Poster
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-500 uppercase ml-1">
                  Upload Poster Image
                </label>
                <div className="relative w-full">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNewImage(e.target.files[0])}
                    className="w-full border border-gray-200 rounded-xl p-2.5 pr-10 text-sm focus:ring-2 focus:ring-[#593004] outline-none cursor-pointer"
                  />
                  <Upload
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#593004] pointer-events-none"
                    size={20}
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold text-gray-500 uppercase ml-1">
                  Poster Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-[#593004] outline-none"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-8 justify-end">
              <button
                onClick={() => { setIsEditOpen(false); setNewImage(null); }}
                className="px-5 py-2 rounded-xl text-gray-500 font-bold hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdatePoster}
                className="px-5 py-2 bg-[#593004] hover:opacity-90 text-white font-bold rounded-xl transition-colors shadow-md cursor-pointer"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal (Outside Grid) */}
      {isDeleteOpen && posterToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-sm border border-gray-100 relative mx-4">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              onClick={() => setIsDeleteOpen(false)}
            >
              ✖
            </button>

            <h2 className="text-xl font-bold text-center text-[#593004] mb-4 pb-2 border-b border-amber-200">
              Delete Poster
            </h2>
            <p className="text-center text-gray-600 mb-8 font-medium">
              Are you sure you want to delete this poster?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="px-5 py-2 rounded-xl text-gray-500 font-bold hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeletePoster}
                disabled={deleting}
                className="px-5 py-2 bg-red-50 hover:bg-red-600 text-white font-bold rounded-xl transition-colors shadow-md cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewPosters;
