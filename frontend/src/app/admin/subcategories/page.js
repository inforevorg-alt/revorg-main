"use client";

import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { categoryService } from "@/services/categoryService";
import { Plus, Search, Trash2, Layers, X } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminSubcategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [subForm, setSubForm] = useState({ parentCategoryId: "", name: "" });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await categoryService.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load subcategories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const allSubcategories = categories.flatMap((cat) =>
    (cat.subcategories || []).map((sub, idx) => ({
      id: `${cat._id || cat.id}-${sub.slug || sub.name}-${idx}`,
      name: sub.name,
      slug: sub.slug || sub.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      parentCategory: cat,
    }))
  );

  const filtered = allSubcategories.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.parentCategory.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenAdd = () => {
    setSubForm({
      parentCategoryId: categories[0]?._id || categories[0]?.id || "",
      name: "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const targetCat = categories.find((c) => (c._id || c.id) === subForm.parentCategoryId);
    if (!targetCat || !subForm.name.trim()) return;
    const existingSubs = Array.isArray(targetCat.subcategories) ? targetCat.subcategories : [];
    const updatedSubs = [...existingSubs, { name: subForm.name.trim() }];
    try {
      await categoryService.updateCategory(targetCat._id || targetCat.id, {
        name: targetCat.name,
        description: targetCat.description || "",
        image: targetCat.image || "",
        status: targetCat.status || "Active",
        subcategories: updatedSubs,
      });
      toast.success(`Subcategory "${subForm.name.trim()}" added!`);
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (item) => {
    const cat = item.parentCategory;
    if (!confirm(`Delete subcategory "${item.name}" from ${cat.name}?`)) return;
    const updatedSubs = (cat.subcategories || []).filter((s) => s.name !== item.name);
    try {
      await categoryService.updateCategory(cat._id || cat.id, {
        name: cat.name,
        description: cat.description || "",
        image: cat.image || "",
        status: cat.status || "Active",
        subcategories: updatedSubs,
      });
      toast.success("Subcategory deleted");
      loadCategories();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  return (
    <AdminLayout title="Subcategory Management">
      <div className="space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-[#E9E1D2] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#17251B]">
              Subcategories ({allSubcategories.length})
            </h2>
            <p className="text-xs text-[#77766D]">
              Manage subcategories under each parent product category
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#77766D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search subcategories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-[#F8F3E9]/60 border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
              />
            </div>

            <button
              onClick={handleOpenAdd}
              disabled={categories.length === 0}
              className="px-4 py-2 bg-[#103B25] hover:bg-[#174F32] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap disabled:opacity-50"
            >
              <Plus className="w-4 h-4" /> Add Subcategory
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E9E1D2] shadow-xs overflow-hidden">
          {loading ? (
            <div className="py-12 text-center text-xs text-[#77766D]">Loading subcategories...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#77766D]">
              No subcategories found. Click &quot;Add Subcategory&quot; to create one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F3E9]/70 text-[#77766D] uppercase tracking-wider border-b border-[#E9E1D2]">
                  <tr>
                    <th className="py-3.5 px-6 font-semibold">Subcategory Name</th>
                    <th className="py-3.5 px-6 font-semibold">Parent Category</th>
                    <th className="py-3.5 px-6 font-semibold">Slug</th>
                    <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E1D2]">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8F3E9]/40 transition-colors">
                      <td className="py-4 px-6 font-semibold text-[#17251B] flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 text-[#103B25]" />
                        {item.name}
                      </td>
                      <td className="py-4 px-6 text-[#103B25] font-medium">
                        {item.parentCategory.name}
                      </td>
                      <td className="py-4 px-6 font-mono text-[#77766D]">{item.slug}</td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Subcategory"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-[#17251B]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#E9E1D2] shadow-2xl w-full max-w-md overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E9E1D2] flex items-center justify-between bg-[#F8F3E9]/50">
                <h3 className="text-base font-bold text-[#17251B]">Add Subcategory</h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-black/5 text-[#77766D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Select Category *</label>
                  <select
                    required
                    value={subForm.parentCategoryId}
                    onChange={(e) => setSubForm({ ...subForm, parentCategoryId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] bg-white focus:outline-hidden focus:border-[#103B25]"
                  >
                    {categories.map((c) => (
                      <option key={c._id || c.id} value={c._id || c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Subcategory Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Leather Kits"
                    value={subForm.name}
                    onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                  />
                </div>
                <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E9E1D2]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#77766D]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#103B25] hover:bg-[#174F32] text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Save Subcategory
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
