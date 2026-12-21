"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminLayout from "@/components/admin/AdminLayout";
import { categoryService } from "@/services/categoryService";
import { uploadService } from "@/services/uploadService";
import { Plus, Search, Edit2, Trash2, CheckCircle2, Upload, Loader2, Image as ImageIcon, X } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [alertMsg, setAlertMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subForm, setSubForm] = useState({ parentCategoryId: "", name: "" });

  const [form, setForm] = useState({
    name: "",
    description: "",
    subcategoriesText: "",
    image: "/images/categories/gift-boxes-hd.png",
    status: "Active",
  });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await categoryService.getCategories();
      setCategories(data || []);
    } catch (err) {
      console.error("Failed to load categories from Atlas:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(""), 4000);
  };

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setForm({
      name: "",
      description: "",
      image: "/images/categories/gift-boxes-hd.png",
      status: "Active",
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      if (res?.url) {
        setForm((prev) => ({ ...prev, image: res.url }));
        toast.success("Image uploaded successfully!");
      }
    } catch (err) {
      toast.error(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleOpenEdit = (c) => {
    setEditingCategory(c);
    setForm({
      name: c.name,
      description: c.description || "",
      subcategoriesText: (c.subcategories || []).map((s) => s.name).join(", "),
      image: c.image || "/images/categories/gift-boxes-hd.png",
      status: c.status || "Active",
    });
    setModalOpen(true);
  };

  const handleOpenAddSub = () => {
    setSubForm({
      parentCategoryId: categories[0]?._id || categories[0]?.id || "",
      name: "",
    });
    setSubModalOpen(true);
  };

  const handleSaveSubcategory = async (e) => {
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
      toast.success(`Subcategory "${subForm.name.trim()}" added to ${targetCat.name}!`);
      setSubModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const subcategories = (form.subcategoriesText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name }));
    const payload = { ...form, subcategories };
    delete payload.subcategoriesText;
    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory._id || editingCategory.id, payload);
        toast.success("Category updated in Catalog!");
      } else {
        await categoryService.createCategory(payload);
        toast.success("New category added to Catalog!");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (id, name) => {
    if (confirm(`Are you sure you want to delete category "${name}" from Catalog?`)) {
      try {
        await categoryService.deleteCategory(id);
        toast.success("Category deleted from Catalog!");
        loadCategories();
      } catch (err) {
        toast.error(`Error: ${err.message}`);
      }
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Category Management " breadcrumbs={["Admin", "Categories"]}>
      <div className="space-y-6 font-sans">
        {alertMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2 text-xs font-semibold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{alertMsg}</span>
          </div>
        )}

        <div className="bg-white p-5 rounded-3xl border border-[#E9E1D2] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-serif font-bold text-[#103B25]">
              Product Categories ({categories.length})
            </h3>
            <p className="text-xs text-[#77766D] mt-0.5">
              Organize corporate gifting catalogue into structured public categories
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-[#77766D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-[#F8F3E9]/60 border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
              />
            </div>

            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-[#103B25] hover:bg-[#174F32] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
            <button
              onClick={handleOpenAddSub}
              disabled={categories.length === 0}
              className="px-4 py-2 bg-[#F8F3E9] hover:bg-[#EFE6D5] text-[#103B25] border border-[#103B25]/25 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap disabled:opacity-50"
            >
              <Plus className="w-4 h-4" /> Add Subcategory
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full py-12 text-center text-xs text-[#77766D]">
              Connecting to Catalog Cluster...
            </div>
          ) : filtered.length > 0 ? (
            filtered.map((cat) => (
              <div
                key={cat._id || cat.id}
                className="bg-white rounded-3xl border border-[#E9E1D2] p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-3">
                    <div className="relative w-14 h-14 rounded-2xl bg-[#F8F3E9] border border-[#E9E1D2] overflow-hidden flex items-center justify-center p-2 shrink-0">
                      <Image
                        src={cat.image || "/images/categories/gift-boxes-hd.png"}
                        alt={cat.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-base text-[#103B25]">{cat.name}</h3>
                      <span className="text-[10px] font-mono text-[#77766D]">Slug: {cat.slug || cat.name.toLowerCase()}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#52524d] mb-4 leading-relaxed line-clamp-2">
                    {cat.description || "Curated enterprise gifting collection."}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F8F3E9] flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {cat.status || "Active"}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(cat)}
                      className="p-1.5 text-[#103B25] hover:bg-[#F8F3E9] rounded-lg transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat._id || cat.id, cat.name)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-xs text-[#77766D]">
              No categories found . Click "Add Category" to create one.
            </div>
          )}
        </div>

        {/* Modal: Add/Edit Category */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl border border-[#E9E1D2] shadow-2xl p-6 sm:p-8 w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E9E1D2]">
                <h3 className="font-serif text-xl font-bold text-[#103B25]">
                  {editingCategory ? "Edit Category " : "Add Category "}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700 text-lg">
                  ✕
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Category Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sustainable Eco Kits"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Category Image</label>
                  
                  {/* File Upload  */}
                  <div className="mb-2">
                    <label className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-[#E9E1D2] hover:border-[#103B25] rounded-xl cursor-pointer bg-[#F8F3E9]/40 hover:bg-[#F8F3E9] transition-all text-xs font-semibold text-[#103B25]">
                      {uploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-[#103B25]" />
                          <span>Uploading ...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-[#103B25]" />
                          <span>Upload File from Device </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploading}
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Or Manual URL / Preview */}
                  <div className="flex items-center gap-2">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#E9E1D2] bg-gray-50 shrink-0">
                      {form.image ? (
                        <Image
                          src={form.image}
                          alt="Preview"
                          fill
                          className="object-cover"
                          unoptimized={form.image.startsWith("http")}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Or enter image URL / path"
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Description</label>
                  <textarea
                    rows={2}
                    placeholder="Short description for storefront banners and navigation..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">
                    Subcategories <span className="text-xs font-normal text-[#77766D]">(comma separated)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Leather Kits, Tech Combos, Eco Boxes"
                    value={form.subcategoriesText || ""}
                    onChange={(e) => setForm({ ...form, subcategoriesText: e.target.value })}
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
                    className="px-5 py-2 text-xs font-semibold bg-[#103B25] text-white rounded-xl hover:bg-[#174F32]"
                  >
                    {editingCategory ? "Save Changes" : "Save "}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {subModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#17251B]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#E9E1D2] shadow-2xl w-full max-w-md overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E9E1D2] flex items-center justify-between bg-[#F8F3E9]/50">
                <h3 className="text-base font-bold text-[#17251B]">Add Subcategory</h3>
                <button
                  onClick={() => setSubModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-black/5 text-[#77766D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSaveSubcategory} className="p-6 space-y-4 text-xs">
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
                    onClick={() => setSubModalOpen(false)}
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
