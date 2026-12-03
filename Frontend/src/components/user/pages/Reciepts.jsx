import React, { useState, useEffect } from "react";
import instance from "../api/axios";
import { BsPrinterFill } from "react-icons/bs";
import { FaShare } from "react-icons/fa";
import { MdDelete, MdShare } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { Share2 } from "lucide-react";


function Receipts() {
    const [name, setName] = useState("");
    const [mobile, setMobile] = useState("");
    const [rows, setRows] = useState([]);
    const [serviceName, setServiceName] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const [owner, setOwner] = useState(null);

    const userId = localStorage.getItem("userId");

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch last customer data
                const res = await instance.get(`/userserviceget/${userId}`);
                if (res.data.success && res.data.data.length > 0) {
                    const latest = res.data.data[0];
                    setName(latest.customername || "");
                    setMobile(latest.phone ? latest.phone.toString() : "");
                }

                // Fetch owner data
                const ownerRes = await instance.get("/user/current-user");
                if (ownerRes.data.success) {
                    setOwner(ownerRes.data.user);
                }
            } catch (error) {
                toast.error(error.response?.data?.message || error.message);
            }
        };
        fetchData();
    }, [userId]);

    // Add service to rows
    const handleAdd = () => {
        if (!serviceName) {
            toast.warn("Please enter a service name!");
            return;
        }
        if (!amount) {
            toast.warn("Please enter an amount!");
            return;
        }
        setRows([...rows, { servicename: serviceName, amount: Number(amount) }]);
        setServiceName("");
        setAmount("");
    };

    // Remove service from rows
    const handleRemove = (index) => {
        setRows(rows.filter((_, i) => i !== index));
    };

    // Update a row
    const handleRowChange = (index, field, value) => {
        const newRows = [...rows];
        if (field === "amount") value = Number(value);
        newRows[index][field] = value;
        setRows(newRows);
    };

    // Calculate total
    const total =
        rows.reduce((sum, row) => sum + Number(row.amount || 0), 0) +
        (serviceName && amount ? Number(amount) : 0);

    const makeReciept = async (mode = "print") => {
        if (loading) return;

        const allServices = [...rows];
        if (serviceName && amount) {
            allServices.push({ servicename: serviceName, amount: Number(amount) });
        }

        if (allServices.length === 0) {
            toast.warn("Add at least one service!");
            return;
        }

        if (!name) {
            toast.warn("Please enter customer name!");
            return;
        }
        if (!mobile) {
            toast.warn("Please enter mobile number!");
            return;
        }
        if (mobile.replace(/\D/g, "").length !== 10) {
            toast.warn("Please enter a valid 10-digit mobile number!");
            return;
        }

        setLoading(true);
        try {
            // Request PDF blob from backend
            const res = await instance.post("/payments", {
                user: userId,
                customerName: name,
                phone: mobile,
                service: allServices
            }, {
                responseType: "blob",
                timeout: 30000 // 30 second timeout
            });

            if (!res.data || res.data.size === 0) {
                throw new Error("Received empty data from server");
            }

            const currentName = String(name || "");
            const currentMobile = String(mobile || "");
            const cleanMobile = currentMobile.replace(/\D/g, "");
            const finalMobile = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;

            if (mode === "print") {
                const blob = new Blob([res.data], { type: "application/pdf" });
                const url = window.URL.createObjectURL(blob);
                const pdfWindow = window.open(url);
                if (pdfWindow) {
                    pdfWindow.onload = () => {
                        pdfWindow.focus();
                        pdfWindow.print();
                    };
                    handleNew();
                } else {
                    toast.info("Please allow popups to print the receipt.");
                    // We don't reset form here so user can try again
                }
            } else if (mode === "whatsapp") {
                const blob = new Blob([res.data], { type: "application/pdf" });

                // Try to share the file if supported (mostly mobile)
                let shared = false;
                if (navigator.share && navigator.canShare && navigator.canShare({ files: [new File([blob], "receipt.pdf", { type: "application/pdf" })] })) {
                    try {
                        const file = new File([blob], `Receipt_${currentName.replace(/\s+/g, "_")}.pdf`, { type: "application/pdf" });
                        await navigator.share({
                            files: [file],
                            title: 'Receipt',
                            text: `Receipt for ${currentName}`,
                        });
                        shared = true;
                    } catch (err) {
                        console.error("Share failed", err);
                    }
                }

                if (!shared) {
                    sendWhatsAppText(allServices, finalMobile, currentName, currentMobile);
                }
                handleNew();
            }

        } catch (error) {
            console.error("Receipt error:", error);

            // Handle Blob errors
            if (error.response?.data instanceof Blob) {
                try {
                    const text = await error.response.data.text();
                    const json = JSON.parse(text);
                    toast.error(json.message || "Server error occurred");
                } catch (e) {
                    toast.error("Failed to generate receipt. Please check your connection.");
                }
            } else {
                toast.error(error.response?.data?.message || error.message || "An unexpected error occurred");
            }
        }
        finally {
            setLoading(false);
        }
    };

    const sendWhatsAppText = (allServices, finalMobile, currentName, currentMobile) => {
        let message = `*Receipt from ${owner?.name || 'e-Mithram'}*\n\n`;
        message += `*Customer:* ${currentName}\n`;
        message += `*Phone:* ${currentMobile}\n\n`;
        message += `*Services:*\n`;
        allServices.forEach(s => {
            message += `- ${s.servicename}: ₹${s.amount}\n`;
        });
        message += `\n*Total Amount: ₹${total}*\n\n`;
        message += `Thank you for using our service!`;

        const encodedMessage = encodeURIComponent(message);
        
        // Reverted to sending TO the customer's number
        const whatsappUrl = `https://wa.me/${finalMobile}?text=${encodedMessage}`;
        
        window.open(whatsappUrl, "_blank");
    };



    const handleNew = () => {
        setName("");
        setMobile("");
        setRows([]);
        setServiceName("");
        setAmount("");
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col  p-6 ">
            <div >
                <div className="bg-[#593004] text-[#FFC107] text-center py-4 rounded-t-lg ">
                    <h1 className="text-2xl font-semibold">Generate Receipts</h1>
                </div>

                <div className="p-6 space-y-4 border border-gray-300">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Name:</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Mobile:</label>
                            <input
                                type="text"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Service Name:</label>
                            <input
                                type="text"
                                value={serviceName}
                                onChange={(e) => setServiceName(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#19A684]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Amount:</label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="mt-1 w-full px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#19A684]"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Total:</label>
                            <input
                                type="text"
                                value={total}
                                readOnly
                                className=" w-full px-3 py-2 border rounded-lg bg-gray-100"
                            />
                        </div>
                        <div className="flex gap-4 mt-5">
                            <button
                                onClick={handleAdd}
                                className="px-3 py-1 bg-[#593004] text-[#FFC107] font-semibold rounded-lg hover:bg-[#422303] cursor-pointer"
                            >
                                + Add
                            </button>
                            <button
                                onClick={() => makeReciept("print")}
                                className="px-3 py-2 bg-[#593004] text-[#FFC107] font-semibold rounded-lg hover:bg-[#422303] cursor-pointer"
                            >
                                {loading ? (
                                    <ClipLoader size={20} color="#fff" />
                                ) : (
                                    <span>
                                        <BsPrinterFill className="inline mr-1 mb-1" /> Print
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={() => makeReciept("whatsapp")}
                                className="px-2 py-2 bg-[#139d7d] text-white rounded-lg hover:bg-[#139d7d] cursor-pointer"
                            >
                                {loading ? (
                                    <ClipLoader size={20} color="#fff" />
                                ) : (
                                    <span>
                                        <FaShare className="inline mr-1 mb-1" size={16} /> Share
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {rows.length > 0 && (
                        <table className="w-full mt-4 border border-gray-300  overflow-hidden">
                            <thead>
                                <tr className="bg-gray-300">
                                    <th className="px-4 py-2">Service Name</th>
                                    <th className="px-4 py-2">Amount</th>
                                    <th className="px-4 py-2">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row, index) => (
                                    <tr key={index} className="border-t border-gray-300">
                                        <td className="px-4 py-2">
                                            <input
                                                type="text"
                                                value={row.servicename}
                                                onChange={(e) => handleRowChange(index, "servicename", e.target.value)}
                                                className="w-full bg-white border border-gray-300 px-2 py-1 rounded-lg"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                value={row.amount}
                                                onChange={(e) => handleRowChange(index, "amount", e.target.value)}
                                                className="w-full bg-white border border-gray-300 px-2 py-1 rounded-lg"
                                            />
                                        </td>
                                        <td className="px-4 py-2 text-center">
                                            <button
                                                onClick={() => handleRemove(index)}
                                                className="px-2 py-1 bg-red-500 text-white rounded cursor-pointer"
                                            >
                                                <MdDelete className="inline mb-1" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    <div className="flex justify-center">
                        <button
                            onClick={handleNew}
                            className="px-4 py-1 bg-[#593004] text-[#FFC107] rounded-lg hover:bg-[#422303] cursor-pointer font-medium"
                        >
                            New
                        </button>
                    </div>
                </div>
            </div>
            <ToastContainer position="top-center" autoClose={3000} style={{ zIndex: 99999 }} />
        </div>
    );
}

export default Receipts;

