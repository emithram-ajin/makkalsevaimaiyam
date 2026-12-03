import { useRef, useState, useEffect } from "react";
import api from '../api/axios'
import { ToastContainer, toast } from "react-toastify";
import { CircleAlert, Eye } from "lucide-react";
import ImageCropper from "../components/ImageCropper";



const ProfileCard = () => {
    const fileInputRef = useRef(null);
    const [preview, setPreview] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [showCropper, setShowCropper] = useState(false);
    const [tempImage, setTempImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const fallback = "/fallbackprofile.jpg";

    // 🔹 Fetch user from backend
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get(`/user/current-user`);

                if (res.data?.user?.profile_pic) {
                    setPreview(res.data?.user?.profile_pic);
                }
            } catch (err) {
                toast.error(err.response?.data?.message || err.message);
            }
        };
        fetchUser();
    }, []);

    // Open file input
    const handleChoose = () => fileInputRef.current.click();

    // Preview file
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // 🔴 Loose size validation for original (5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB");
            e.target.value = null;
            return;
        }

        const reader = new FileReader();
        reader.addEventListener("load", () => {
            setTempImage(reader.result);
            setShowCropper(true);
        });
        reader.readAsDataURL(file);

        // Reset input
        e.target.value = null;
    };

    const handleCropComplete = (croppedBlob) => {
        const croppedFile = new File([croppedBlob], "profile_pic.jpg", {
            type: "image/jpeg",
            lastModified: Date.now(),
        });

        setSelectedFile(croppedFile);
        setPreview(URL.createObjectURL(croppedFile));
    };


    // Confirm & upload
    const handleConfirm = async () => {
        if (!selectedFile) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("profile_pic", selectedFile);
            const userId = localStorage.getItem("userId")
            if (userId) {
                const res = await api.put(
                    `/user/update/${userId}`,
                    formData,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );

                if (res.data?.user?.profile_pic) {


                    setPreview(profile_pic);
                }

                toast.success("Profile updated!");

                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }

            setSelectedFile(null);
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };


    return (
        <>

            <ToastContainer position="top-right" autoClose={3000} />

            <div className="flex flex-col items-center">
                <div className="w-[600px]   p-10 space-y-6 ">

                    <div className="flex justify-center mb-8">
                        <div 
                            className="relative w-[230px] h-[230px] rounded-full border-4 border-[#593004] p-1 shadow-lg cursor-pointer group overflow-hidden"
                            onClick={() => setShowPreview(true)}
                        >
                            <div className="w-full h-full rounded-full overflow-hidden relative">
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Profile Preview"
                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                    />
                                ) : (
                                    <img
                                        src={fallback}
                                        alt="Fallback"
                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                    />
                                )}
                                
                                {/* Hover Overlay */}
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                    <div className="bg-white/20 backdrop-blur-sm p-3 rounded-full">
                                        <Eye className="text-white w-8 h-8" />
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>


                    {/* Buttons */}
                    <div className="flex justify-center gap-2.5">
                        <button
                            onClick={handleChoose}
                            className="w-[180px] h-[40px] rounded-md bg-[#593004] hover:bg-[#422303] flex justify-center items-center font-bold text-[#FFC107] cursor-pointer"
                        >
                            Change DP
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={loading || !selectedFile}
                            className={`w-[180px] h-[40px] rounded-md flex justify-center font-bold items-center transition-all 
                                ${loading || !selectedFile 
                                    ? "bg-gray-400 text-white cursor-not-allowed" 
                                    : "bg-[#593004] text-[#FFC107] hover:bg-[#422303] cursor-pointer"}`}
                        >
                            {loading ? "Updating..." : "Confirm DP"}
                        </button>

                    </div>

                    {/* Hidden input */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </div>
                <div className="w-full max-w-[900px] px-4 ">
                    <div className="flex items-start gap-3 rounded-lg border-t-4 border-[#593004] bg-[#FDF8F2] px-4 py-2 text-md text-[#593004]">
                        <CircleAlert className="h-6 w-6 mt-0.5 text-[#593004] flex-shrink-0" />
                        <p className="leading-relaxed">
                            <strong>Important:</strong> This photo is used in <strong>certificates</strong> and for major <strong>official purposes.</strong>
                            Please upload your <strong>own clear image.</strong> The image will be <strong>auto-cropped to 500 &times; 500 pixels.</strong>
                        </p>
                    </div>
                </div>
            </div>

            {showCropper && (
                <ImageCropper
                    open={showCropper}
                    image={tempImage}
                    onClose={() => setShowCropper(false)}
                    onCropComplete={handleCropComplete}
                />
            )}

            {/* Full Screen Preview Modal */}
            {showPreview && (
                <div 
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 cursor-zoom-out"
                    onClick={() => setShowPreview(false)}
                >
                    <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
                        <button 
                            className="absolute -top-12 right-0 text-white hover:text-gray-300 flex items-center gap-2 font-medium bg-white/10 px-4 py-1 rounded-full backdrop-blur-sm transition-colors"
                            onClick={() => setShowPreview(false)}
                        >
                            Close
                        </button>
                        <img
                            src={preview || fallback}
                            alt="Full Preview"
                            className="w-[500px] max-w-full h-auto object-contain rounded-lg shadow-2xl border-4 border-white/10"
                            onClick={(e) => e.stopPropagation()}
                        />

                    </div>
                </div>
            )}
        </>

    );
};

export default ProfileCard;
