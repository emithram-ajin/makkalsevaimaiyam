import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Pencil, Search, Plus, ChevronDown, Upload, ArrowUpDown, Trash2 } from 'lucide-react';
import api from "../../user/api/axios";
import { toast } from 'react-toastify';

const ManageCategorie = () => {
  const [categories, setCategories] = useState([]);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [categoryRows, setCategoryRows] = useState([{ name: "", package: "" }]);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/category/categories");
      setCategories(data.categories || data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleRefresh = () => {
    fetchCategories();
  };

  const handleChange = (index, field, value) => {
    const updated = [...categoryRows];
    updated[index][field] = value;
    setCategoryRows(updated);
  };

  const handleAddCategory = () => {
    setCategoryRows([...categoryRows, { name: "", package: "" }]);
  };

  const handleSaveCategory = async () => {
    try {
      for (const row of categoryRows) {
        if (!row.name) continue;
        const formData = new FormData();
        formData.append("name", row.name);
        formData.append("package", String(row.package));
        formData.append("priority", String(row.priority || ""));
        if (row.image) formData.append("image", row.image);
        await api.post("/category/categoryadd", formData);
      }
      toast.success("Category added successfully!");
      fetchCategories();
      setIsModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleUpdateCategory = async () => {
    const row = categoryRows[0];
    try {
      const formDataObj = new FormData();
      formDataObj.append("name", row.name);
      formDataObj.append("package", String(row.package || ""));
      formDataObj.append("priority", String(row.priority || ""));
      if (row.image) formDataObj.append("image", row.image);
      await api.put(`/category/categoryupdate/${editCategoryId}`, formDataObj);
      toast.info("Category updated successfully!");
      fetchCategories();
      setIsEditFormOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await api.delete(`/category/categorydelete/${id}`);
      setCategories(prev => prev.filter(cat => cat._id !== id));
      toast.warn("Deleted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <div className="bg-gray-50 p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Manage Categories</h2>
        <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-teal-600 text-white rounded-lg flex items-center gap-2 cursor-pointer">
          <Plus size={18} /> Add Category
        </button>
      </div>

      {/* Simplified for internal use in ManuallyForm if needed */}
      <div className="space-y-2">
         {categories.map((cat, i) => (
           <div key={cat._id} className="flex justify-between p-2 bg-white rounded shadow-sm">
             <span>{cat.name}</span>
             <button onClick={() => handleDeleteCategory(cat._id)} className="text-red-500"><Trash2 size={16} /></button>
           </div>
         ))}
      </div>

      {/* Modal Backdrop & Container would go here if this page was used standalone */}
    </div>
  );
};

export default ManageCategorie;
