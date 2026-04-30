import React, { Fragment, useEffect, useState, useCallback, useMemo } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../../user/api/axios";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  getPaginationRowModel,
} from "@tanstack/react-table";
import {
  Eye,
  PencilLine,
  Trash2,
  CheckCircle2,
  Key,
  Mail,
  ChevronDown,
  Filter,
  ArrowUpDown,
} from "lucide-react";
import { Confirm1, Loading1 } from "../utils/Constants";
import Manuallyform from "./Manuallyform";

const StaffUserTable = ({
  userfilter = { role: "user" },
  paramStatus = "",
  restrictToCurrentStaff = false,
}) => {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [sorting, setSorting] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [globalFilter, setGlobalFilter] = useState("");
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [staff, setStaff] = useState([]);
  const [isPassOpen, setIsPassOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [activemode, setActivemode] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [forcedBdoId, setForcedBdoId] = useState(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const pageSizeOptions = [
    { id: 5, label: "Show 5" },
    { id: 10, label: "Show 10" },
    { id: 20, label: "Show 20" },
    { id: 50, label: "Show 50" },
  ];

  const [filters, setFilters] = useState({
    status: paramStatus,
    created_at_from: "",
    created_at_to: "",
    expiry_from: "",
    expiry_to: "",
    centre_id: "",
    place: "",
    district: "",
    bdo: "",
    pin: ""
  });

  const fetchUsers = async (pageNumber = 1, searchTerm = "", filtersData, pageSizeOverride) => {
    if (restrictToCurrentStaff && !forcedBdoId) return;
    setIsLoading(true);
    try {
      const currentFilters = { ...(filtersData || filters), status: paramStatus };
      // Map frontend filter names to backend expected names if different
      const params = {
        ...userfilter,
        ...currentFilters,
        created_at_fromDate: currentFilters.created_at_from,
        created_at_toDate: currentFilters.created_at_to,
        expiry_fromDate: currentFilters.expiry_from,
        expiry_toDate: currentFilters.expiry_to,
        page: pageNumber,
        search: searchTerm,
        limit: pageSizeOverride ?? pageSize,
        ...(restrictToCurrentStaff ? { bdo: forcedBdoId } : {}),
      };
       
      const response = await api.get("/user/getAll", { params });

      if (response.data.success) {
        setUsers(response.data.users);
        setTotalPages(response.data.totalPages);
        setTotalUsers(response.data.totalUsers ?? 0);
        setPage(pageNumber);
      }
    } catch (err) {
      toast.error("Something went wrong, try again");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    if (!restrictToCurrentStaff) return;
    try {
      const res = await api.get("/user/current-user");
      const id = res?.data?.user?._id;
      if (id) setForcedBdoId(id);
    } catch (err) {
      console.error("Error fetching current user:", err);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await api.get("/staff/getAll", { params: { role: "Staff" } });
      setStaff(response.data.staffs);
    } catch (err) {
      console.error("Error fetching staff:", err);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchStaff();
  }, []);

  useEffect(() => {
    if (restrictToCurrentStaff && !forcedBdoId) return;
    fetchUsers(1, globalFilter, { ...filters, status: paramStatus });
  }, [paramStatus, forcedBdoId, restrictToCurrentStaff]);

  useEffect(() => {
    table.setPageSize(pageSize);
  }, [pageSize]);

  const handleChangePassword = async () => {
    try {
      if (newPassword !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }
      const res = await api.put(`/user/change-password/${selectedUser._id}`, { password: newPassword });
      if (res.data.success) {
        toast.success("Password changed successfully");
      } else {
        toast.error("Failed to change password");
      }
      setIsPassOpen(false);
      setNewPassword("");
      setConfirmPassword("");
      setSelectedUser(null);
    } catch (err) {
      toast.error("Failed to change password");
    }
  };

  const handleDelete = useCallback(async (userId) => {
    try {
      const ok = await Confirm1({
        title: "Delete User",
        message: "Do you really want to delete this user?",
        confirmText: "Yes, Delete",
      });

      if (ok) {
        const res = await api.delete(`/user/delete/${userId}`);
        if (res.data.success) {
          toast.success(res.data.message);
          setUsers((prev) => prev.filter((u) => u._id !== userId));
        } else {
          toast.error("Failed to delete user");
        }
      }
    } catch (err) {
      toast.error("Failed to delete user");
    }
  }, []);

  const columns = useMemo(() => [
    {
      accessorKey: "profile_pic",
      header: "Profile",
      cell: ({ row }) => {
        const cloudinaryUrl = row.original.cloudinaryProfileUrl;
        let displayUrl = "/images/fallbackprofile.jpg";
        if (cloudinaryUrl) {
          displayUrl = cloudinaryUrl.replace("/upload/", "/upload/w_50,h_50,c_thumb/");
        }
        return (
          <img
            src={displayUrl}
            alt={row.original.name}
            className="h-10 w-10 rounded-full object-cover border border-gray-200 shadow-sm"
            onError={(e) => { e.target.src = "/images/fallbackprofile.jpg"; }}
          />
        );
      },
    },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "centre_id", header: "Center ID" },
    { accessorKey: "mobile", header: "Mobile" },
    {
      accessorFn: (row) => row.location?.place,
      id: "place",
      header: "Place",
    },
    {
      accessorFn: (row) => row.location?.district,
      id: "district",
      header: "District",
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ getValue }) => {
        const rawDate = getValue();
        return rawDate ? new Date(rawDate).toISOString().split("T")[0] : "-";
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span
          className={`px-2 py-1 rounded-full text-[10px] font-bold ${
            row.original.status === "active"
              ? "bg-green-50 text-green-600"
              : row.original.status === "new"
              ? "bg-blue-50 text-blue-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          {row.original.status?.toUpperCase()}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <button
            type="button"
            onClick={() => navigate(`/staff/view-user/${user._id}`)}
            title="View details"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Eye size={18} className="text-indigo-500" />
          </button>
        );
      },
    },
  ], [navigate, handleDelete]);

  const table = useReactTable({
    data: users,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  if (isLoading && users.length === 0) return <Loading1 />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 py-3 mb-4 mt-4 rounded-xl">
        <div className="flex flex-row items-center gap-3 flex-wrap">
          <input
            type="text"
            placeholder="Search by name or all other fields..."
            value={globalFilter}
            onChange={(e) => {
              const value = e.target.value;
              setGlobalFilter(value);
              fetchUsers(1, value);
            }}
            className="w-full sm:w-[420px] md:w-[480px] px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#19A684] outline-none"
          />

          <button
            onClick={() => setShowFilterModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[rgb(var(--brand-primary))] text-white text-sm rounded-lg hover:bg-[rgb(var(--brand-primary-hover))] transition cursor-pointer"
          >
            <Filter size={16} />
            Filter
          </button>

          <button
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 cursor-pointer"
            onClick={() => {
              setGlobalFilter("");
              const reset = {
                status: "",
                created_at_from: "",
                created_at_to: "",
                expiry_from: "",
                expiry_to: "",
                centre_id: "",
                place: "",
                district: "",
                bdo: "",
                pin: "",
              };
              setFilters(reset);
              fetchUsers(1, "", reset);
            }}
          >
            Reset
          </button>
        </div>

        <div className="flex flex-wrap gap-4">
          <Listbox
            value={pageSize}
            onChange={(value) => {
              setPageSize(value);
              fetchUsers(1, globalFilter, filters, value);
            }}
          >
            <div className="relative min-w-[121px]">
              <ListboxButton className="relative cursor-pointer rounded-lg min-w-[121px] bg-gray-200 text-gray-700 py-2.5 pl-4 pr-10 text-left sm:text-sm font-medium">
                <span>
                  {pageSizeOptions.find((opt) => opt.id === pageSize)?.label}
                </span>
                <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-700" />
                </span>
              </ListboxButton>

              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <ListboxOptions className="absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                  {pageSizeOptions.map((option) => (
                    <ListboxOption
                      key={option.id}
                      value={option.id}
                      className={({ active }) =>
                        `relative cursor-pointer select-none py-2 pl-4 pr-4 rounded-lg mx-1 ${active ? "bg-green-100 text-green-900" : "text-gray-700"
                        }`
                      }
                    >
                      {({ selected }) => (
                        <span className={selected ? "font-semibold text-[rgb(var(--brand-primary))]" : "font-normal"}>
                          {option.label}
                        </span>
                      )}
                    </ListboxOption>
                  ))}
                </ListboxOptions>
              </Transition>
            </div>
          </Listbox>
        </div>
      </div>

      {isLoading ? <Loading1 /> : (
        <div style={{ borderRadius: 16, overflow: "hidden", position: "relative" }}>
          <div style={{ width: "100%", borderRadius: 16, overflowX: "auto" }}>
            <table className="min-w-full border-gray-200 shadow-lg rounded-2xl">
              <thead className="bg-[rgb(var(--brand-primary))] text-white">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="h-12.5">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className="px-4 py-2 text-left text-sm font-semibold select-none cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && <ArrowUpDown size={14} className="opacity-70" />}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-400">
                    No users found matching your criteria
                  </td>
                </tr>
              )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 bg-gray-50/30 border-t border-gray-100 flex items-center justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
              <p className="text-sm text-gray-500 font-medium">
                Page {page} of {totalPages}
              </p>
              <p className="text-sm text-gray-500 font-medium">
                Showing {users.length} of {totalUsers}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => fetchUsers(page - 1, globalFilter)}
                disabled={page === 1}
                className="px-3 py-1 border border-gray-200 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => fetchUsers(page + 1, globalFilter)}
                disabled={page === totalPages}
                className="px-3 py-1 border border-gray-200 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      <Dialog open={showFilterModal} onClose={() => setShowFilterModal(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="relative mx-auto max-w-lg w-full bg-white p-6 rounded-3xl shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <DialogTitle className="text-xl font-bold text-gray-800">Filter Users</DialogTitle>
              <button onClick={() => setShowFilterModal(false)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Centre ID</label>
                <input
                  type="text"
                  placeholder="ID..."
                  value={filters.centre_id}
                  onChange={(e) => setFilters({ ...filters, centre_id: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="new">New</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">District</label>
                <input
                  type="text"
                  placeholder="District..."
                  value={filters.district}
                  onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Place</label>
                <input
                  type="text"
                  placeholder="Place..."
                  value={filters.place}
                  onChange={(e) => setFilters({ ...filters, place: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
                />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Created Range</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={filters.created_at_from}
                    onChange={(e) => setFilters({ ...filters, created_at_from: e.target.value })}
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
                  />
                  <input
                    type="date"
                    value={filters.created_at_to}
                    onChange={(e) => setFilters({ ...filters, created_at_to: e.target.value })}
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  const reset = {
                    status: "", created_at_from: "", created_at_to: "",
                    expiry_from: "", expiry_to: "", centre_id: "",
                    place: "", district: "", bdo: "", pin: ""
                  };
                  setFilters(reset);
                  fetchUsers(1, globalFilter, reset);
                }}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors text-sm font-bold"
              >
                Reset
              </button>
              <button
                onClick={() => { setShowFilterModal(false); fetchUsers(1, globalFilter); }}
                className="px-6 py-2 bg-[rgb(var(--brand-primary))] text-white rounded-xl hover:opacity-90 transition-opacity text-sm font-bold shadow-md"
              >
                Apply Filters
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>

      {/* Edit Form Modal */}
      {showForm && (
        <Dialog open={showForm} onClose={() => setShowForm(false)} className="relative z-50">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-md" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <DialogPanel className="mx-auto max-w-5xl w-full bg-white p-8 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-center mb-8 sticky top-0 bg-white z-10 py-2 border-b border-gray-100">
                <DialogTitle className="text-2xl font-black text-gray-800">
                  {activemode ? "Activate Franchise" : "Edit Franchise Details"}
                </DialogTitle>
                <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  ✕
                </button>
              </div>
              <Manuallyform 
                editMode={true} 
                user={selectedUser} 
                activeMode={activemode} 
                closefn={() => { setShowForm(false); fetchUsers(page, globalFilter); }} 
              />
            </DialogPanel>
          </div>
        </Dialog>
      )}

      {/* Change Password Modal */}
      <Dialog open={isPassOpen} onClose={() => setIsPassOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="mx-auto max-w-sm w-full bg-white p-6 rounded-3xl shadow-2xl">
            <DialogTitle className="text-xl font-bold text-gray-800 mb-6">Change Password</DialogTitle>
            <div className="space-y-4">
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
              />
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[rgb(var(--brand-primary))] outline-none"
              />
              <div className="flex justify-end gap-3 mt-8">
                <button
                  onClick={() => setIsPassOpen(false)}
                  className="px-6 py-2 text-gray-500 font-bold text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleChangePassword}
                  className="px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors text-sm font-bold shadow-md"
                >
                  Update
                </button>
              </div>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
};

export default StaffUserTable;
