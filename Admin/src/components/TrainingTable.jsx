import React, { useEffect, useState, useMemo } from "react";
import {
    Eye,
    ShieldX,
    Pencil,
    MessageSquare,
    Key,
    Trash2,
    CheckCircle2,
    Clock,
} from "lucide-react";
import StarRating from "../components/StarRatingProps";
import api from "../api/axios"
import { Loading1 } from "../utils/Constants";
import Mypopup from "../utils/Mypopup";
import ViewFull from "./ViewFull";
import { toast } from "react-toastify";


const TrainingTable = ({ filter = {} }) => {
    const [search, setSearch] = useState("");
    const [openRow, setOpenRow] = useState(null);
    const [training, setTraining] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewAll, setViewAll] = useState(false);
    const [selected, setSelected] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    useEffect(() => {
        fetchTraining();
    }, [JSON.stringify(filter)]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search]);


    const fetchTraining = async () => {
        setLoading(true)
        try {
            const res = await api.get("/training/getall", { params: filter });
            if (res.data.success) {
                setTraining(res.data.training)
            }
        }
        catch (err) {
            toast.error(err.response?.data?.message || "Error while fetching datas, try again");
        } finally {
            setLoading(false);
        }

    }

    // Filter training by search input (checks both user and trainer names)
    const filteredTraining = training.filter((tr) => {
        const userName = tr.user?.name?.toLowerCase() || "";
        const trainerName = tr.trainer?.name?.toLowerCase() || "";
        const query = search.toLowerCase();
        return userName.includes(query) || trainerName.includes(query);
    });

    const totalPages = Math.ceil(filteredTraining.length / pageSize) || 1;
    const paginatedTraining = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredTraining.slice(start, start + pageSize);
    }, [filteredTraining, currentPage, pageSize]);


    return (
        <div className="">
            {/* Search + Reset */}
            <div className="flex items-center gap-2 ml-5 m-5 flex-wrap">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by User or Trainer"
                    className="px-3 py-2 border rounded-md w-64 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                    onClick={() => setSearch("")}
                    className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition cursor-pointer"
                >
                    Reset
                </button>
            </div>

            {/* Table */}
            <div className="p-4">
                {loading ? <Loading1 /> :
                    <div className="shadow rounded-lg overflow-auto bg-white border border-gray-150">
                        <table className="min-w-full bg-white">
                            {/* mb-[50px] */}
                            <thead>
                                <tr className="bg-[#5B7CFA] text-white text-sm">
                                    <th className="p-3 text-left border-r">Portal</th>
                                    <th className="p-3 text-left border-r">User Profile</th>
                                    <th className="p-3 text-left border-r">Trainer Profile</th>
                                    <th className="p-3 text-left border-r">Rating</th>
                                    <th className="p-4 text-left border-r">Feedback</th>
                                    <th className="p-3 text-left">Status</th>
                                    <th className="p-3 text-left"></th>
                                </tr>
                            </thead>
                            <tbody className="text-sm text-gray-700 ">
                                {paginatedTraining.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-6 py-12 text-center text-gray-500 font-medium bg-gray-50/50"
                                        >
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <span className="text-3xl">📭</span>
                                                <span className="text-base text-gray-500 font-semibold">No training data available</span>
                                                <span className="text-xs text-gray-400">There are no records matching the criteria.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedTraining.map((tr, i) => (
                                        <tr
                                            key={i}
                                            className="border-b border-b-gray-400 hover:bg-gray-50 transition-colors relative"
                                        >
                                            {/* Portal */}
                                            <td className="p-3">
                                                {(() => {
                                                    const rawName = tr.user?.name || "";
                                                    if (rawName.startsWith("[") && rawName.includes("]")) {
                                                        return rawName.split("]")[0].replace("[", "").trim().toUpperCase();
                                                    }
                                                    if (rawName.includes("-")) {
                                                        return rawName.split("-")[0].trim().toUpperCase();
                                                    }
                                                    return "EMITRAM";
                                                })()}
                                            </td>
                                            {/* Profile */}
                                            <td className="p-3">
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <img
                                                        src={tr.user?.profile_pic || "/images/fallbackprofile.jpg"}
                                                        alt={tr.user?.name || "User"}
                                                        className="w-10 h-10 rounded-full object-cover border"
                                                    />
                                                    {(() => {
                                                        const rawName = tr.user?.name || "";
                                                        if (rawName.startsWith("[") && rawName.includes("]")) {
                                                            return rawName.split("]").slice(1).join("]").trim();
                                                        }
                                                        if (rawName.includes("-")) {
                                                            return rawName.split("-").slice(1).join("-").trim();
                                                        }
                                                        return rawName || "Deleted User";
                                                    })()}
                                                </div>
                                            </td>
                                            {/* Trainer Profile */}
                                            <td className="p-3">
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <img
                                                        src={tr.trainer?.profile_pic ?? "/images/fallbackprofile.jpg"}
                                                        alt={tr.trainer?.name ?? ""}
                                                        className="w-10 h-10 rounded-full object-cover border"
                                                    />

                                                    {/* Trainer Name */}
                                                    {tr.trainer?.name ?? ""}
                                                </div>
                                            </td>
                                            {/* Rating */}
                                            <td className="p-3">
                                                <StarRating rating={tr.rate ?? 0} />
                                            </td>
                                            {/* Feedback */}
                                            <td className="p-3">{tr.feedback}</td>
                                            {/* Status */}
                                            <td className="p-3">
                                                {tr.status === "completed" ? (
                                                    <span className="flex items-center gap-1 text-blue-600 font-semibold">
                                                        <CheckCircle2 className="h-5 w-5" />
                                                        Completed
                                                    </span>
                                                ) : tr.status === "pending" ? (
                                                    <span className="flex items-center gap-1 text-orange-500 font-semibold">
                                                        <Clock className="h-5 w-5" />
                                                        Pending
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-500">Unknown</span>
                                                )}
                                            </td>

                                            {/* Action menu */}
                                            <td className="p-3 relative">
                                                <button
                                                    onClick={() => setOpenRow(openRow === i ? null : i)}
                                                    className="p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
                                                >
                                                    ⋮
                                                </button>
                                                {openRow === i && (
                                                    <div
                                                        className="absolute right-[50px] mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-300 py-2 z-50"
                                                        style={{ top: "0px", marginBottom: "1rem" }} // extra space below
                                                    >
                                                        <button onClick={() => { setViewAll(true); setSelected(tr); setOpenRow(null) }} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-100 cursor-pointer">
                                                            <Eye className="w-4 h-4 text-blue-500" /> View Schedules
                                                        </button>
                                                        {/* <button className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-100">
                                                            <Pencil className="w-4 h-4 text-green-500" /> Edit Details
                                                        </button> */}
                                                    </div>
                                                )}
                                            </td>

                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>}
            </div>

            {/* Pagination Controls */}
            {!loading && filteredTraining.length > 0 && (
                <div className="flex items-center justify-center w-full mt-4 mb-6 gap-4">
                    {/* Prev button */}
                    <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        &lt;
                    </button>

                    {/* Page Numbers */}
                    <div className="flex gap-2 flex-wrap">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                            if (
                                p === 1 ||
                                p === totalPages ||
                                (p >= currentPage - 1 && p <= currentPage + 1)
                            ) {
                                return (
                                    <button
                                        key={p}
                                        onClick={() => setCurrentPage(p)}
                                        className={`px-3 py-1 border rounded font-medium transition-colors cursor-pointer ${
                                            currentPage === p
                                                ? "bg-[#5B7CFA] text-white border-[#5B7CFA]"
                                                : "bg-white text-gray-700 hover:bg-gray-50"
                                        }`}
                                    >
                                        {p}
                                    </button>
                                );
                            } else if (
                                (p === currentPage - 2 && p > 1) ||
                                (p === currentPage + 2 && p < totalPages)
                            ) {
                                return (
                                    <span key={p} className="px-3 py-1 text-gray-400 select-none">
                                        …
                                    </span>
                                );
                            }
                            return null;
                        })}
                    </div>

                    {/* Next button */}
                    <button
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        &gt;
                    </button>
                </div>
            )}

            {viewAll && selected && (
                <Mypopup onClose={() => { setViewAll(false); setSelected(null) }} title={"🗓️ View Full Schedule"} child={<ViewFull itemId={selected._id} />} />
            )}
        </div>
    );
};

export default TrainingTable;
