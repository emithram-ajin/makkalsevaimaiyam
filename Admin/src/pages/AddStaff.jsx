import React from "react";
import { Upload } from "lucide-react";
import { toast } from "react-toastify";
import instance from "../api/axios.js";
import CustomCalendar from "../components/CustomCalendar";
import { Listbox, ListboxButton, ListboxOption, ListboxOptions, Transition } from "@headlessui/react";
import { ChevronDown } from "lucide-react";
import { Fragment } from "react";
import ImageCropper from "../components/ImageCropper";

function AddStaff({ mode = "add", onCancel, onSubmitSuccess, initialData = null }) {
  const initialFormData = {
    name: "",
    mobile: "",
    designation: "",
    official_phone: "",
    joining_date: "",
    email: "",
    password: "",
    salary: "",
    id_proof: null,
    profile_pic: null,
    remarks: "",
  };
  const isEdit = mode === "edit";

  const [formData, setFormData] = React.useState(initialFormData);
  const [designations, setDesignations] = React.useState([]);
  const [showCropper, setShowCropper] = React.useState(false);
  const [tempImage, setTempImage] = React.useState(null);

  React.useEffect(() => {
    const fetchDesignations = async () => {
      try {
        const res = await instance.get("/designation");
        if (Array.isArray(res.data)) {
          setDesignations(res.data);
        } else if (Array.isArray(res.data.data)) {
          setDesignations(res.data.data);
        } else {
          setDesignations([]);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      }
    };
    fetchDesignations();
  }, []);

  // Prefill data when editing
  React.useEffect(() => {
    if (isEdit && initialData) {
      setFormData({
        ...initialFormData,
        ...initialData,
        joining_date: initialData.joining_date
          ? initialData.joining_date.split("T")[0]
          : "",
        password: "", // don't prefill password
        id_proof: undefined,
        profile_pic: undefined
      });
    }
  }, [isEdit, initialData]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      const file = files[0];
      
      // ✅ 5MB Limit
      if (file && file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }

      if (name === "profile_pic" && file) {
        // Open cropper for profile pic
        const reader = new FileReader();
        reader.addEventListener("load", () => {
          setTempImage(reader.result);
          setShowCropper(true);
        });
        reader.readAsDataURL(file);
        e.target.value = ""; // Reset input
        return;
      }
      setFormData({ ...formData, [name]: file });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleCropComplete = (croppedBlob) => {
    // Create a file from the blob
    const croppedFile = new File([croppedBlob], "staff_photo.jpg", {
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

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("mobile", formData.mobile);
      data.append("designation", formData.designation);
      data.append("official_phone", formData.official_phone);
      data.append("joining_date", formData.joining_date);
      data.append("email", formData.email);
      if (!isEdit || formData.password) {
        data.append("password", formData.password);
      }
      data.append("salary", formData.salary);
      data.append("remarks", formData.remarks);

      if (formData.id_proof) data.append("id_proof", formData.id_proof);
      if (formData.profile_pic) data.append("profile_pic", formData.profile_pic);

      let res;
      if (isEdit && initialData?._id) {
        // update staff
        res = await instance.put(`/staff/update/${initialData.userid}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Staff updated successfully!");
      } else {
        // add staff
        res = await instance.post("/staff/add", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Staff added successfully!");
      }

      setFormData(initialFormData);
      if (onSubmitSuccess) onSubmitSuccess(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    if (onCancel) onCancel();
  };

  return (
    <div className="p-5 min-h-screen w-full">
      <h1 className="text-2xl font-bold">{isEdit ? "Edit Staff" : "Add Staff"}</h1>
      <p className="text-gray-500 text-sm mt-1 mb-4">
        {isEdit ? "Update staff details" : "Add a new staff member"}
      </p>

      <form
        onSubmit={handleSubmit}
        className="max-w-5xl mx-auto bg-white rounded-3xl shadow-md p-6 space-y-6"
      >
        <div className="grid grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Name<span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="relative w-full cursor-pointer rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all"
                placeholder="Enter Full Name"
                required
              />
            </div>

            {/* Designation */}
            <div className="relative w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Designation<span className="text-red-600">*</span>
              </label>

              <Listbox
                value={designations.find((d) => d._id === formData.designation) || null}
                onChange={(selected) =>
                  setFormData((prev) => ({
                    ...prev,
                    designation: selected?._id || "",
                  }))
                }
              >
                <div className="relative">
                  <ListboxButton className="relative w-full cursor-pointer rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all">
                    {formData.designation ? (
                      <span className="truncate">
                        {designations.find((d) => d._id === formData.designation)?.name}
                      </span>
                    ) : (
                      <span className="text-gray-400">Select Designation</span>
                    )}

                    <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    </span>
                  </ListboxButton>

                  <Transition
                    as={Fragment}
                    leave="transition ease-in duration-100"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                  >
                    <ListboxOptions className="absolute z-50 top-full mt-1 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-2xl border border-amber-200 focus:outline-none sm:text-sm">
                      {designations.length > 0 ? (
                        designations.map((designation) => (
                          <ListboxOption
                            key={designation._id}
                            value={designation}
                            className={({ active }) =>
                              `relative cursor-pointer select-none py-2.5 pl-3 pr-4 rounded-lg mx-1 ${active
                                ? "bg-[#FDF8F2] text-[#593004]"
                                : "text-gray-700"
                              }`
                            }
                          >
                            {({ selected }) => (
                              <div className="flex items-center gap-2">
                                <span
                                  className={
                                    selected
                                      ? "font-semibold text-[#593004]"
                                      : "font-normal"
                                  }
                                >
                                  {designation.name}
                                </span>

                                {selected && (
                                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#593004]"></span>
                                )}
                              </div>
                            )}
                          </ListboxOption>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-gray-400 text-sm">
                          No designation found
                        </div>
                      )}
                    </ListboxOptions>
                  </Transition>
                </div>
              </Listbox>
            </div>

            {/* Joining Date */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Joining Date<span className="text-red-600">*</span>
              </label>
              <CustomCalendar
                value={formData.joining_date}
                onChange={(date) => setFormData(prev => ({ ...prev, joining_date: date }))}
                placeholder="Select Joining Date"
                openDirection="down"
                className="w-full"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Password<span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="relative w-full cursor-pointer rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all"
                placeholder="Enter Password"
                required
                disabled={mode === "edit"}
              />
            </div>

            {/* Govt ID Proof */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Govt ID Proof{!isEdit ? <span className="text-red-600">*</span> : (initialData?.id_proof && <span className="text-red-600"> *Proof Present</span>)}
              </label>
              <label className="flex items-center justify-between relative w-full  rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-3 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all cursor-pointer">
                <span>{formData.id_proof ? formData.id_proof.name : "Choose File"}</span>
                <Upload className="w-5 h-5 text-[rgb(var(--brand-primary))]" />
                <input
                  type="file"
                  name="id_proof"
                  accept="image/*"
                  className="hidden"
                  onChange={handleChange}
                />
              </label>
              <p className="text-xs text-gray-500">JPG, JPEG, PNG (max 5MB)</p>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Personal Phone */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Personal Phone Number<span className="text-red-600">*</span>
              </label>

              <div className="flex items-center w-full rounded-lg border border-[#593004]/50 bg-white focus-within:ring-1 focus-within:ring-[#593004] hover:border-[#593004] transition-all overflow-hidden">
                <span className="px-3 py-2.5 text-sm text-gray-700 border-r border-gray-200 bg-gray-50">
                  +91
                </span>

                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="Enter Phone Number"
                  className="w-full px-3 py-2.5 outline-none bg-transparent text-sm"
                  required
                />
              </div>
            </div>

            {/* Official Phone */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Official Phone Number
              </label>

              <div className="flex items-center w-full rounded-lg border border-[#593004]/50 bg-white focus-within:ring-1 focus-within:ring-[#593004] hover:border-[#593004] transition-all overflow-hidden">
                <span className="px-3 py-2.5 text-sm text-gray-700 border-r border-gray-200 bg-gray-50">
                  +91
                </span>

                <input
                  type="tel"
                  name="official_phone"
                  value={formData.official_phone}
                  onChange={handleChange}
                  placeholder="Enter Phone Number"
                  className="w-full px-3 py-2.5 outline-none bg-transparent text-sm"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Email ID<span className="text-red-600">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="relative w-full cursor-pointer rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all"
                placeholder="Enter personal email"
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Salary<span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className="relative w-full cursor-pointer rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all"
                placeholder="Enter Salary"
              />
            </div>

            {/* Staff Photo */}
            <div>
              <label className="block text-sm font-semibold mb-1">
                Staff Photo{!isEdit ? <span className="text-red-600">*</span> : (initialData?.id_proof && <span className="text-red-600"> *Porfile Present</span>)}
              </label>
              <label className="flex items-center justify-between relative w-full  rounded-lg border border-[#593004]/50 bg-white py-2.5 pl-3 pr-3 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all cursor-pointer">
                <span>
                  {formData.profile_pic ? formData.profile_pic.name : "Choose File"}
                </span>
                <Upload className="w-5 h-5 text-[rgb(var(--brand-primary))]" />
                <input
                  type="file"
                  name="profile_pic"
                  accept="image/*"
                  className="hidden"
                  onChange={handleChange}
                />
              </label>
              <p className="text-xs text-gray-500">
                JPG, JPEG, PNG (max 5MB, 250×250px preferred)
              </p>
            </div>
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label className="block text-sm font-semibold mb-1">Remarks (Optional)</label>
          <textarea
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            className="relative w-full cursor-pointer rounded-lg border border-[#593004]/50 bg-white py-6 pl-3 pr-10 text-left focus:outline-none focus:ring-1 focus:ring-[#593004] sm:text-sm hover:border-[#593004] transition-all"
            placeholder="Enter remarks"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={handleCancel}
            className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-[rgb(var(--brand-primary))] text-white px-6 py-2 rounded-lg hover:bg-[rgb(var(--brand-primary-hover))] cursor-pointer"
          >
            {isEdit ? "Update" : "Submit"}
          </button>
        </div>
      </form>

      {/* Profile Photo Cropper */}
      <ImageCropper
        open={showCropper}
        onClose={() => setShowCropper(false)}
        image={tempImage}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}

export default AddStaff;

