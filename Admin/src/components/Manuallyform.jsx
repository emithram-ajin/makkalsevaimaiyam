import React, { useState, useEffect, Fragment, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import ManageCategories from "./ManageCategorie";
import api from "../api/axios";
import { toast } from "react-toastify";
import { indiaStates } from "../utils/indiaStates";
import ImageCropper from "./ImageCropper";
import { sanitizeIdForType, validateIdForType } from "../utils/id";
import { Listbox, ListboxButton, ListboxOption, ListboxOptions, Transition } from "@headlessui/react";
import DatePicker from "react-datepicker";
import CustomCalendar from "./CustomCalendar";
import "react-datepicker/dist/react-datepicker.css";

// Modern upward-opening custom select
const CustomSelect = ({ value, onChange, name, options, placeholder = "Select an option", disabled = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const sel = options.find((o) => String(o.value) === String(value));
  const pick = (v) => { onChange({ target: { name, value: v } }); setOpen(false); };
  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((p) => !p)}
        className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-sm sm:text-base text-left transition-all focus:outline-none ${disabled ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
          : open ? "border-[#593004] ring-1 ring-[#593004] bg-white cursor-pointer"
            : "border-[#593004]/50 bg-white hover:border-[#593004] cursor-pointer"}`}
      >
        <span className={sel && sel.value !== "" ? "text-gray-800" : "text-gray-400"}>
          {sel && sel.value !== "" ? sel.label : placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-500 ml-2 flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 w-full z-50 bg-white rounded-xl border border-amber-200 shadow-2xl overflow-hidden">
          <div className="max-h-56 overflow-y-auto py-1">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => pick(opt.value)}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center gap-2 ${String(value) === String(opt.value)
                  ? "bg-[#FDF8F2] text-[#593004] font-semibold"
                  : opt.value === "" ? "text-gray-400 hover:bg-gray-50"
                    : "text-gray-700 hover:bg-[#FDF8F2] hover:text-[#593004]"}`}
              >
                {String(value) === String(opt.value) && opt.value !== "" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#593004] flex-shrink-0 inline-block"></span>
                )}
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Manuallyform = ({ editMode = false, user = null, closefn = () => { }, activeMode = false }) => {
  const navigate = useNavigate();
  const [staff, setStaff] = useState([]);
  const [selectedBDO, setSelectedBDO] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    password: "",
    confirmPassword: "",
    mobile: "",
    secondaryMobile: "",
    email: "",
    hearAbout: "",
    place: "",
    district: "",
    state: "",
    centreId: "",
    expiryDate: "",
    franchiseFee: "",
    comments: "",
    profile_pic: null,
    pinCode: "",
    region: "",
    //none
    bdo: "",
    maxLogins: 2,
    address: "",
    package_feature: "",
    location_link: "",
    proof_type: "",
    proof_data: "",
    packageName: "",
    trainingScheduled: "false",
    address1: "",
    address2: "",
    posterNumber: "",
    posterPlace: ""
  });
  const [resolving, setResolving] = useState(false);
  const [resolvedCoords, setResolvedCoords] = useState(null);
  const [proofError, setProofError] = useState("");
  const [pinError, setPinError] = useState("");
  const [expiryError, setExpiryError] = useState("");
  const formatDate = (isoDate) => {
    return isoDate ? isoDate.split("T")[0] : "";
  };
  const districts = selectedState
    ? indiaStates.find((s) => s.name === selectedState)?.districts || []
    : [];

  useEffect(() => {
    fetchStaff();
    if (editMode) {
      addFields();
    }
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await api.get("/staff/getall", { params: { role: "Staff", status: "active" } });
      setStaff(response.data.staffs);
      if (editMode && user.bdo) {
        const matchedBDO = response.data.staffs.find((e) => e.userid === user.bdo._id);
        if (matchedBDO) {
          setSelectedBDO(matchedBDO);
        }
      }

    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "profile_pic" && files && files.length > 0) {
      const file = files[0];

      // 1️⃣ Size validation (Keep a loose limit for the original file, e.g., 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Original image must be less than 5MB");
        e.target.value = "";
        return;
      }

      // Open cropper with this file
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setTempImage(reader.result);
        setShowCropper(true);
      });
      reader.readAsDataURL(file);
      e.target.value = "";
      return;
    }

    // Expiry date: clear error when set (DatePicker/CustomCalendar uses onChange)
    if (name === "expiryDate") {
      if (value) setExpiryError("");
      setFormData((prev) => ({ ...prev, expiryDate: value }));
      return;
    }


    // Special handling: profile_pic handled above

    // Proof type change
    if (name === "proof_type") {
      setFormData((prev) => ({ ...prev, proof_type: value, proof_data: "" }));
      setProofError("");
      return;
    }

    if (name === "proof_data") {
      const sanitized = sanitizeIdForType(formData.proof_type, value);
      const check = validateIdForType(formData.proof_type, sanitized);
      setProofError(check.ok ? "" : check.message || "");
      setFormData((prev) => ({ ...prev, proof_data: sanitized }));
      return;
    }

    // Enforce digits-only, max 10 for phone fields
    if (name === "mobile" || name === "secondaryMobile") {
      let digits = value.replace(/\D/g, "");
      if (digits.length > 10) digits = digits.slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: digits }));
      return;
    }

    // PIN code: digits only, max 6
    if (name === "pinCode") {
      let digits = String(value).replace(/\D/g, "").slice(0, 6);
      setFormData((prev) => ({ ...prev, pinCode: digits }));
      if (digits && digits.length !== 6) setPinError("PIN must be exactly 6 digits");
      else setPinError("");
      return;
    }

    // Normal input handling
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear resolved coordinates if the link changes
    if (name === "location_link") {
      setResolvedCoords(null);
    }
  };

  const handleResolveLocation = async () => {
    // Get latest value from DOM in case onBlur hasn't fired
    const inputVal = document.getElementById("location_link_input")?.value || formData.location_link;

    if (!inputVal) {
      toast.warn("Please paste a link first");
      return;
    }
    setResolving(true);
    try {
      const response = await api.post("/user/resolve-location", { url: inputVal });
      if (response.data.success) {
        setResolvedCoords(response.data.coordinates);
        toast.success("Location Resolved!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not resolve link. Please try raw coordinates.");
    } finally {
      setResolving(false);
    }
  };

  // Map Picker Helper Component
  const MapClickHandler = ({ setPos }) => {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPos([lat, lng]);
      },
    });
    return null;
  };

  const handleCropComplete = (croppedBlob) => {
    // Create a file from the blob
    const croppedFile = new File([croppedBlob], "profile_pic.jpg", {
      type: "image/jpeg",
      lastModified: Date.now(),
    });

    setFormData((prev) => ({
      ...prev,
      profile_pic: croppedFile,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append("name", formData.fullName);
    data.append("password", formData.password);
    data.append("mobile", formData.mobile);
    data.append("email", formData.email);
    data.append("secondary_mobile", formData.secondaryMobile || "");
    data.append("source", formData.hearAbout || "");
    data.append("expiry_date", formData.expiryDate);
    data.append("franchise_fee", formData.franchiseFee);
    data.append("remarks", formData.comments || "");
    data.append("bdo", selectedBDO?.userid || "");
    data.append("package_feature", formData.package_feature || "");
    data.append("location_link", formData.location_link || "");
    data.append("address", formData.address || "");
    data.append("packageName", formData.packageName || "");
    data.append("region", formData.region || "");
    data.append("trainingScheduled", formData.trainingScheduled === "true");
    data.append("address1", formData.address1 || "");
    data.append("address2", formData.address2 || "");
    data.append("maxLogins", formData.maxLogins || 2);
    data.append("posterNumber", formData.posterNumber || "");
    data.append("posterPlace", formData.posterPlace || "");

    if (formData.proof_type !== "" && formData.proof_data !== "") {
      const proof = {
        type: formData.proof_type,
        data: formData.proof_data
      }
      data.append("proof", JSON.stringify(proof));
    }
    const location = {
      state: selectedState,
      district: selectedDistrict,
      place: formData.place,
      pin: formData.pinCode
    };
    data.append("location", JSON.stringify(location));

    if (formData.profile_pic) {
      data.append("profile_pic", formData.profile_pic);
    }

    try {
      // Expiry date required
      if (!formData.expiryDate) {
        toast.error("Expiry Date is required");
        setExpiryError("Expiry Date is required");
        setLoading(false);
        return;
      }
      // Validate PIN for India
      if (formData.region === "india") {
        if (!formData.pinCode || formData.pinCode.length !== 6) {
          toast.error("Please enter a valid 6-digit PIN code");
          setLoading(false);
          return;
        }
      }

      const response = await api.post("/user/new-user", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("User created successfully!");
      navigate("/admin");
    } catch (err) {
      toast.error(err.response?.data?.message || "Server Error");
    } finally {
      setLoading(false);
    }
  };

  const addFields = () => {

    setFormData({
      fullName: user.name,
      password: user.password,
      confirmPassword: user.password,
      mobile: user.mobile,
      secondaryMobile: user.secondary_mobile,
      email: user.email,
      hearAbout: user.source,
      place: user.location.place,
      district: user.location.district,
      state: user.location.state,
      centreId: user.centre_id,
      expiryDate: formatDate(user.expiry_date),
      franchiseFee: user.franchise_fee,
      comments: user.remarks,
      profile_pic: user.profile_pic,
      pinCode: user.location.pin,
      bdo: user.bdo?.userid || "",
      maxLogins: user.maxLogins,
      address: user.address,
      package_feature: user.package_feature,
      location_link: user.location_link ? `${user.location_link.lat}, ${user.location_link.lng}` : "",
      proof_type: user.proof?.type || "",
      proof_data: user.proof?.data || "",
      packageName: user.packageName || "",
      trainingScheduled: user.trainingScheduled ? "true" : "false",
      region: user.region || "",
      address1: user.location?.address1 || "",
      address2: user.location?.address2 || "",
      posterNumber: user.posterNumber || "",
      posterPlace: user.posterPlace || ""

    })
    setSelectedState(user.location.state)
    setSelectedDistrict(user.location.district)

  }

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append("name", formData.fullName);
    data.append("mobile", formData.mobile);
    data.append("email", formData.email);
    data.append("secondary_mobile", formData.secondaryMobile || "");
    data.append("source", formData.hearAbout || "");
    data.append("expiry_date", formData.expiryDate);
    data.append("franchise_fee", formData.franchiseFee);
    data.append("remarks", formData.comments || "");
    data.append("bdo", selectedBDO?.userid || "");
    data.append("package_feature", formData.package_feature || "");
    data.append("location_link", formData.location_link || "");
    data.append("address", formData.address || "");
    data.append("centre_id", formData.centreId || "");
    data.append("packageName", formData.packageName || "");
    data.append("region", formData.region || "");
    data.append("trainingScheduled", formData.trainingScheduled === "true");
    data.append("maxLogins", formData.maxLogins || 2);
    data.append("posterNumber", formData.posterNumber || "");
    data.append("posterPlace", formData.posterPlace || "");
    if (activeMode) {
      data.append("status", "active");
      data.append("password", formData.password || "")
    }
    if (formData.proof_type !== "" && formData.proof_data !== "") {
      const proof = {
        type: formData.proof_type,
        data: formData.proof_data
      }
      data.append("proof", JSON.stringify(proof));
    }
    let location = {};

    if (formData.region === "india") {
      location = {
        state: selectedState,
        district: selectedDistrict,
        place: formData.place,
        pin: formData.pinCode
      };
    }

    if (formData.region === "gcc") {
      location = {
        address1: formData.address1,
        address2: formData.address2
      };
    }
    data.append("location", JSON.stringify(location));

    if (formData.profile_pic) {
      data.append("profile_pic", formData.profile_pic);
    }

    try {
      const response = await api.put(`/user/update-user/${user._id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("User updated successfully!");
      closefn();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: "",
      password: "",
      confirmPassword: "",
      mobile: "",
      secondaryMobile: "",
      email: "",
      hearAbout: "",
      place: "",
      district: "",
      state: "",
      centreId: "",
      expiryDate: "",
      franchiseFee: "",
      comments: "",
      profile_pic: null,
      pinCode: "",
      bdo: "",
      maxLogins: 2,
      address: "",
      package_feature: "",
      location_link: "",
      proof_type: "",
      proof_data: "",
      packageName: "",
      region: "",
      trainingScheduled: "false",
      posterNumber: "",
      posterPlace: ""
    });
    setSelectedState("");
    setSelectedDistrict("");
    setSelectedBDO(null);
  };




  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
        {/* Full Name */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name*
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* Mobile */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mobile Number*
          </label>
          <input
            type="tel"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
            placeholder="Enter your mobile number"
            inputMode="numeric"
            pattern="\d*"
            maxLength={10}
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* Email */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Address*
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email address"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* Region */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">Region*</label>
          <CustomSelect
            name="region"
            value={formData.region}
            onChange={(e) => { handleChange(e); setSelectedState(""); setSelectedDistrict(""); }}
            options={[
              { value: "", label: "Select an option" },
              { value: "india", label: "India" },
              { value: "gcc", label: "GCC" },
            ]}
          />
        </div>

        {/* ---------------- INDIA FIELDS ---------------- */}
        {formData.region === "india" && (
          <>
            {/* State */}
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">State*</label>
              <CustomSelect
                name="state"
                value={selectedState}
                onChange={(e) => { setSelectedState(e.target.value); setSelectedDistrict(""); }}
                options={[
                  { value: "", label: "Select State" },
                  ...indiaStates.map((s) => ({ value: s.name, label: s.name })),
                ]}
                placeholder="Select State"
              />
            </div>

            {/* District */}
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">District*</label>
              <CustomSelect
                name="district"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                disabled={!selectedState}
                options={[
                  { value: "", label: "Select District" },
                  ...districts.map((d) => ({ value: d, label: d })),
                ]}
                placeholder="Select District"
              />
            </div>



            {/* PIN */}
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code*</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d*"
                maxLength={6}
                name="pinCode"
                value={formData.pinCode}
                onChange={handleChange}
                placeholder="PIN"
                className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
              />
              {pinError && <p className="text-xs text-red-500 mt-1">{pinError}</p>}
            </div>
          </>
        )}

        {/* ---------------- GCC FIELDS ---------------- */}
        {formData.region === "gcc" && (
          <>
            {/* Address 1 */}
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">Country*</label>
              <input
                type="tel"
                name="secondaryMobile"
                value={formData.secondaryMobile}
                onChange={handleChange}
                placeholder="Secondary mobile number"
                inputMode="numeric"
                pattern="\d*"
                maxLength={10}
                className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
              />
            </div>

            {/* Address 2 */}
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">City*</label>
              <input
                type="text"
                name="address2"
                value={formData.address2}
                onChange={handleChange}
                placeholder="Enter Address Line 2"
                className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
              />
            </div>
          </>
        )}

        {/* Place */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">Place*</label>
          <input
            type="text"
            name="place"
            value={formData.place}
            onChange={handleChange}
            placeholder="Enter your place"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* Expiry Date */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiry Date*
          </label>

          <CustomCalendar
            value={formData.expiryDate}
            minDate={new Date()}
            onChange={(date) =>
              setFormData((prev) => ({
                ...prev,
                expiryDate: date,
              })) || setExpiryError("")
            }
            placeholder="Select expiry date"
            openDirection="down"
            className="w-full"
          />
          {expiryError && <p className="text-xs text-red-500 mt-1">{expiryError}</p>}
        </div>

        {/* Package */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">Package*</label>
          <CustomSelect
            name="packageName"
            value={formData.packageName}
            onChange={handleChange}
            options={[
              { value: "", label: "Select an option" },
              { value: "makkalsevaimaiyam", label: "Makkal Sevai Maiyam" },
            ]}
          />
        </div>


        <hr className="col-span-2 border-gray-200 border-t-2 my-2"></hr>

        {/* Hear About */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">How did you hear about us?*</label>
          <CustomSelect
            name="hearAbout"
            value={formData.hearAbout}
            onChange={handleChange}
            options={[
              { value: "", label: "Select an option" },
              { value: "Google", label: "Google" },
              { value: "Friend", label: "Friend" },
              { value: "Advertisement", label: "Advertisement" },
            ]}
          />
        </div>

        {/* Password */}
        {(!editMode || activeMode) && (<div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Create Password*
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>)}

        {/* Confirm Password */}
        {(!editMode || activeMode) && (<div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password*
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Password"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>)}

        {/* Centre ID */}
        {editMode && !activeMode && (<div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Centre ID*
          </label>
          <input
            type="text"
            name="centreId"
            value={formData.centreId}
            onChange={handleChange}
            placeholder="Enter your centre ID"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>)}


        {/* Secondary Mobile */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secondary Mobile Number (Optional)
          </label>
          <input
            type="tel"
            name="secondaryMobile"
            value={formData.secondaryMobile}
            onChange={handleChange}
            placeholder="Enter your secondary mobile number"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* Franchise Fee */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Franchise Fee*
          </label>
          <input
            type="number"
            name="franchiseFee"
            value={formData.franchiseFee}
            onChange={handleChange}
            placeholder="Enter fee"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* BDO Selection Dropdown */}
        <div className="relative w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">BDO*</label>
          <Listbox value={selectedBDO} onChange={setSelectedBDO}>
            <div className="relative">
              <ListboxButton className="relative w-full cursor-pointer rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all">
                {selectedBDO ? (
                  <div className="flex items-center gap-2">
                    <img src={selectedBDO.profile_pic || "/images/fallbackprofile.jpg"} alt={selectedBDO.name} className="h-7 w-7 rounded-full object-cover" />
                    <span className="truncate">{selectedBDO.name}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">Select BDO</span>
                )}
                <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </span>
              </ListboxButton>
              <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0">
                <ListboxOptions className="absolute z-50 top-full mt-1 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-2xl border border-amber-200 focus:outline-none sm:text-sm">
                  {staff.length > 0 ? (
                    staff.map((person) => (
                      <ListboxOption
                        key={person._id}
                        value={person}
                        className={({ active }) =>
                          `relative cursor-pointer select-none py-2.5 pl-3 pr-4 rounded-lg mx-1 ${active ? "bg-[#FDF8F2] text-[#593004]" : "text-gray-700"
                          }`
                        }
                      >
                        {({ selected }) => (
                          <div className="flex items-center gap-2">
                            <img src={person.profile_pic || "/images/fallbackprofile.jpg"} alt={person.name} className="h-6 w-6 rounded-full object-cover" />
                            <span className={selected ? "font-semibold text-[#593004]" : "font-normal"}>{person.name}</span>
                            {selected && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#593004]"></span>}
                          </div>
                        )}
                      </ListboxOption>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-gray-400 text-sm">No staff found</div>
                  )}
                </ListboxOptions>
              </Transition>
            </div>
          </Listbox>
        </div>

        {/* Maxminum Login */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Maximum Logins*
          </label>
          <input
            type="number"
            name="maxLogins"
            value={formData.maxLogins}
            onChange={handleChange}
            placeholder="Enter Maximum Logins"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* Training */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">Training</label>
          <CustomSelect
            name="trainingScheduled"
            value={formData.trainingScheduled}
            onChange={handleChange}
            options={[
              { value: "false", label: "Needed" },
              { value: "true", label: "Not Needed" },
            ]}
          />
        </div>



        {/* Package features */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Package features (Optional)
          </label>
          <input
            type="text"
            name="package_feature"
            value={formData.package_feature}
            onChange={handleChange}
            placeholder="Enter Package Features"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* location_link */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location Link / Coordinates*
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              name="location_link"
              id="location_link_input"
              value={formData.location_link}
              onChange={handleChange}
              placeholder="Paste Google Maps link or 'lat, lng'"
              className="flex-1 rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004] bg-white"
            />
            <button
              type="button"
              onClick={handleResolveLocation}
              disabled={resolving || !formData.location_link}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all shadow-sm
                ${resolving ? 'bg-gray-200 text-gray-400' : 'bg-[#593004] text-[#FFC107] hover:bg-[#422303] active:scale-95'}`}
              title="Find coordinates from the link"
            >
              {resolving ? "..." : "Locate"}
            </button>
          </div>
          {resolvedCoords && (
            <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
              <span className="text-[11px] font-bold text-green-700">
                🎯 Location Found: {resolvedCoords.lat}, {resolvedCoords.lng}
              </span>
              <span className="text-[10px] text-green-600 bg-white px-2 py-0.5 rounded border border-green-100 shadow-xs">
                READY
              </span>
            </div>
          )}
          {!resolvedCoords && formData.location_link && (
            <p className="mt-1 text-[10px] text-gray-500 italic">
              Click 'Resolve' to verify the location on the map.
            </p>
          )}
        </div>

        {/* proof */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Proof Id (Optional)
          </label>
          <div className="flex gap-2">
            <CustomSelect
              name="proof_type"
              value={formData.proof_type}
              onChange={handleChange}
              options={[
                { value: "", label: "Select Type" },
                { value: "Aadhar", label: "Aadhar" },
                { value: "PAN", label: "PAN" },
              ]}
            />
            {formData.proof_type !== "" ? (<input
              type="text"
              name="proof_data"
              value={formData.proof_data}
              onChange={handleChange}
              placeholder="Enter Number"
              className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
            />) : (<input
              type="text"
              name="proof_data"
              value={formData.proof_data}
              onChange={handleChange}
              placeholder="Enter Number"
              className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
              readOnly
            />)}
          </div>

        </div>

        {/* remarks */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Comments (Optional)
          </label>
          <input
            type="text"
            name="comments"
            value={formData.comments}
            onChange={handleChange}
            placeholder="Enter comments"
            className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004]"
          />
        </div>

        {/* Poster Information */}
        <div className="lg:col-span-2 mt-4 pt-4 border-t border-gray-200">
          <h3 className="text-base sm:text-lg font-semibold text-teal-700 uppercase mb-3">
            Poster Information
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Poster Number */}
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Poster Number
              </label>
              <input
                type="text"
                name="posterNumber"
                value={formData.posterNumber}
                onChange={handleChange}
                placeholder="Enter poster contact number"
                className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004] bg-white"
              />
              <p className="text-xs text-gray-500 mt-1">
                If empty, the user's registered phone number will be used automatically.
              </p>
              <div className="mt-2 text-xs p-2.5 rounded-lg bg-[#FDF8F2] border border-amber-200 text-[#593004]">
                <span className="font-semibold block">
                  Current poster number: {formData.posterNumber?.trim() ? formData.posterNumber.trim() : (formData.mobile || "N/A")}
                </span>
                <span className="text-gray-600">
                  {formData.posterNumber?.trim()
                    ? "Using custom poster number."
                    : "Using user's registered phone number because no custom poster number is configured."}
                </span>
              </div>
            </div>

            {/* Poster Place */}
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Poster Place
              </label>
              <input
                type="text"
                name="posterPlace"
                value={formData.posterPlace}
                onChange={handleChange}
                placeholder="Enter poster place/location"
                className="w-full rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004] bg-white"
              />
              <p className="text-xs text-gray-500 mt-1">
                If empty, the user's existing place/location will be used automatically.
              </p>
              <div className="mt-2 text-xs p-2.5 rounded-lg bg-[#FDF8F2] border border-amber-200 text-[#593004]">
                <span className="font-semibold block">
                  Current poster place: {formData.posterPlace?.trim() ? formData.posterPlace.trim() : (formData.place || "N/A")}
                </span>
                <span className="text-gray-600">
                  {formData.posterPlace?.trim()
                    ? "Using custom poster place."
                    : "Using user's existing place because no custom poster place is configured."}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Address + Upload Section */}
        <div className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-6 pt-6 border-t border-gray-200">
          {/* Address */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address(Optional)
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter address"
              className="w-full h-32 sm:h-40 bg-neutral-100 rounded-lg border border-[#593004]/50 px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-1 focus:ring-[#593004] resize-none"
            />
          </div>

          {/* Upload Photo */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Upload Profile Photo
            </label>

            <div className="flex flex-col items-center justify-center w-full h-32 sm:h-40 border-2 border-dashed border-[#593004]/50 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors relative">

              <input
                type="file"
                name="profile_pic"
                onChange={handleChange}
                className="hidden"
                id="profile_pic"
                accept="image/jpeg,image/jpg,image/png"
              />

              {formData.profile_pic ? (<label
                htmlFor="profile_pic"
                className="flex flex-col items-center justify-center text-gray-500 text-xs sm:text-sm cursor-pointer text-center p-2"
              >
                {formData.profile_pic instanceof File && (
                  <img
                    src={URL.createObjectURL(formData.profile_pic)}
                    alt="Profile Preview"
                    className="absolute inset-0 w-full h-full object-cover rounded-lg"
                  />
                )}
                {typeof formData.profile_pic === "string" && (
                  <img
                    src={formData.profile_pic}
                    alt="Profile Preview"
                    className="absolute inset-0 w-full h-full object-cover rounded-lg"
                  />
                )}
              </label>) : (<label
                htmlFor="profile_pic"
                className="flex flex-col items-center justify-center text-gray-500 text-xs sm:text-sm cursor-pointer text-center p-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 sm:h-10 sm:w-10 text-[rgb(var(--brand-primary))] mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V3m0 9l-3-3m3 3l3-3"
                  />
                </svg>

                <span className="text-center">
                  Click to upload or drag and drop
                  <br />
                  <span className="text-xs">JPG, JPEG, PNG (Auto-crop to 500×500 px)</span>
                </span>
              </label>)}


            </div>

            {formData.profile_pic && (
              <p className="text-xs text-gray-600 mt-1">
                Selected: {formData.profile_pic.name || "Uploaded Image"}
              </p>
            )}
          </div>


        </div>

        {/* Buttons */}
        <div className="lg:col-span-2 flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 mt-6 sm:mt-8">
          <button
            type="button"
            className="w-full sm:w-auto px-6 py-2 bg-pink-500 text-white rounded-full shadow hover:bg-pink-600 transition-colors font-medium cursor-pointer"
            onClick={handleCancel}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            onClick={formData.packageName === "" ? () => { toast.warn("Please select package") } : editMode ? handleEdit : handleSubmit}
            className="w-full sm:w-auto px-6 py-2 bg-[#593004] text-[#FFC107] rounded-full shadow hover:bg-[#422303] transition-colors font-semibold cursor-pointer"
          >
            {loading
              ? "Processing..."
              : activeMode
                ? "Activate User"
                : editMode
                  ? "Update User"
                  : "Complete Registration"}
          </button>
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
    </>
  );
};


export default Manuallyform;