import React, { useState } from "react";
import api from "../../user/api/axios";
import { toast } from "react-toastify";
import ClipLoader from "react-spinners/ClipLoader";

const Importform = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [response, setResponse] = useState(null)
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.name.endsWith(".csv")) {
            setSelectedFile(file);
        } else {
            toast.error("Please select a valid CSV file");
            setSelectedFile(null);
        }
    };


    const handleImport = async () => {
        if (!selectedFile) {
            toast.error("Please select a CSV file first");
            return;
        }

        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            setLoading(true)
            toast.info("Processing... Please wait.");
            const response = await api.post("/user/import-csv", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (response.data.success) {
                setResponse(response.data);
                toast.success("CSV imported successfully!");

                if (response.data.errorCsv) {
                    const blob = new Blob([response.data.errorCsv], { type: "text/csv" });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "error.csv";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                }

                setSelectedFile(null); // Clear file after successful import
            } else {
                toast.error("Import failed");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Import failed");
        } finally {
            setLoading(false)
        }
    };
    const handleErrorCsv = () => {
        if (response.errorCsv) {
            const blob = new Blob([response.errorCsv], { type: "text/csv" });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "error.csv";
            document.body.appendChild(a);
            a.click();
            a.remove();
        }
    }

    return (
        <div className="bg-white rounded-xl p-4 sm:p-6 lg:p-8">
            {/* Instructions */}
            <p className="text-sm text-gray-600 mb-6 text-center">
                Import CSV of Customers and enroll them into Makkal Sevai Maiyam. <br />
                <a
                    href="/dummy.csv"
                    download="dummy.csv"
                    className="text-teal-600 font-bold underline mx-1"
                >
                    Click here
                </a>{" "}

                to download sample CSV before uploading. <br />
                Please read instructions carefully before uploading.
            </p>

            {/* Upload Section */}
            <div className="flex justify-center mb-8 items-center gap-4 flex-wrap">
                <label
                    htmlFor="csvUpload"
                    className="px-6 py-2 rounded-md bg-gray-100 text-gray-700 cursor-pointer hover:bg-gray-200 transition border border-gray-200 font-medium"
                >
                    Select CSV
                </label>
                <input
                    type="file"
                    id="csvUpload"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileChange}
                />

                {/* Show Selected File Name */}
                {selectedFile && (<span className="text-sm text-gray-700">
                    Selected file:{" "}
                    <span className="font-medium text-gray-900">
                        {selectedFile ? selectedFile.name : "No file selected"}
                    </span>
                </span>)}

                {loading ? (
                    <button
                        type="button"
                        className="px-6 py-2 rounded-md bg-teal-600 text-white flex items-center justify-center min-w-[100px]"
                    >
                        <ClipLoader color="#FFFFFF" size={20} />
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleImport}
                        className="px-8 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer font-bold transition-all shadow-md active:scale-95"
                    >
                        Import
                    </button>
                )}

            </div>
            {response && (
                <div className="mt-4 p-6 bg-gray-50 border border-gray-200 rounded-xl flex flex-col justify-center items-center gap-3">
                    <p className="text-green-600 font-semibold">Inserted Users: {response.inserted}</p>
                    <p className="text-red-600 font-semibold">Failed Rows: {response.failed}</p>
                    {response.errorCsv && (
                        <button
                            type="button"
                            onClick={handleErrorCsv}
                            className="mt-2 px-6 py-2 rounded-md bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-all font-medium cursor-pointer"
                        >
                            Download Error CSV
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default Importform;
