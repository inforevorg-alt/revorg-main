"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminLayout from "@/components/admin/AdminLayout";
import { miscService } from "@/services/miscService";
import { uploadService } from "@/services/uploadService";
import { Plus, Trash2, Edit2, CheckCircle2, Building2, Upload, Loader2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [alertMsg, setAlertMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    logoText: "",
    logo: "",
    status: "Active",
    priority: 1,
  });

  const loadBrands = async () => {
    setLoading(true);
    try {
      const data = await miscService.getBrands();
      setBrands(data || []);
    } catch (err) {
      console.error("Failed to load brands:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(""), 4000);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      if (res?.url) {
        setForm((prev) => ({ ...prev, logo: res.url }));
        toast.success("Brand logo uploaded successfully!");
      }
    } catch (err) {
      toast.error(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleOpenEdit = (b) => {
    setEditingBrand(b);
    setForm({
      name: b.name || b.logoText || "",
      logoText: b.logoText || b.name || "",
      logo: b.logo || "",
      status: b.status || "Active",
      priority: b.priority || 1,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingBrand) {
        await miscService.deleteBrand(editingBrand.id || editingBrand._id);
      }
      await miscService.createBrand({
        ...form,
        logoText: form.logoText || form.name,
      });
      toast.success(editingBrand ? "Brand updated successfully!" : "Brand added successfully!");
      setEditingBrand(null);
      setModalOpen(false);
      setForm({
        name: "",
        logoText: "",
        logo: "",
        status: "Active",
        priority: brands.length + 1,
      });
      loadBrands();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (id, name) => {
    if (confirm(`Are you sure you want to delete brand "${name}"?`)) {
      try {
        await miscService.deleteBrand(id);
        toast.success("Brand deleted successfully!");
        loadBrands();
      } catch (err) {
        toast.error(`Error: ${err.message}`);
      }
    }
  };

  return (
    <AdminLayout title="Trusted Brands" breadcrumbs={["Admin", "Brands"]}>
      <div className="space-y-6 font-sans">
        {alertMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2 text-xs font-semibold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{alertMsg}</span>
          </div>
        )}

        <div className="bg-white p-5 rounded-3xl border border-[#E9E1D2] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-serif font-bold text-[#103B25]">Partner Logos & Social Proof</h3>
            <p className="text-xs text-[#77766D]">Brands showcased in the homepage marquee & corporate trust sections</p>
          </div>
          <button
            onClick={() => {
              setForm({
                name: "",
                logoText: "",
                logo: "",
                status: "Active",
                priority: brands.length + 1,
              });
              setModalOpen(true);
            }}
            className="w-full sm:w-auto px-4 py-2 bg-[#103B25] hover:bg-[#174F32] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" /> Add Partner Brand
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {brands.map((b) => (
            <div
              key={b.id || b._id}
              className="group bg-white rounded-3xl p-5 border border-[#E9E1D2] shadow-xs text-center flex flex-col justify-between hover:border-[#103B25] hover:shadow-md transition-all relative"
            >
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleOpenEdit(b)}
                  className="p-1 text-gray-400 hover:text-[#103B25] rounded-lg transition-colors cursor-pointer"
                  title="Edit Brand"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(b.id || b._id, b.name || b.logoText)}
                  className="p-1 text-gray-300 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                  title="Delete Brand"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-16 flex items-center justify-center font-bold text-lg text-[#103B25] font-serif">
                {b.logo ? (
                  <div className="relative w-full h-12">
                    <Image
                      src={b.logo}
                      alt={b.name}
                      fill
                      className="object-contain"
                      unoptimized={b.logo.startsWith("http")}
                    />
                  </div>
                ) : (
                  <span>{b.logoText || b.name}</span>
                )}
              </div>

              <div className="pt-3 border-t border-[#F8F3E9] flex items-center justify-between text-[11px]">
                <span className="text-emerald-700 font-semibold">{b.status || "Active"}</span>
                <span className="text-[#77766D]">Pos: #{b.priority || 1}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Add Brand */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl border border-[#E9E1D2] shadow-2xl p-6 sm:p-8 w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E9E1D2]">
                <h3 className="font-serif text-xl font-bold text-[#103B25]">Add Partner Brand</h3>
                <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700 text-lg">
                  ✕
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Brand Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Adobe, Flipkart, TCS"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value, logoText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Brand Logo </label>
                  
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
                          <span>Upload Brand Logo</span>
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

                  <input
                    type="text"
                    placeholder="Or enter logo image URL (Optional)"
                    value={form.logo}
                    onChange={(e) => setForm({ ...form, logo: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#17251B] mb-1">Display Priority</label>
                    <input
                      type="number"
                      min="1"
                      value={form.priority}
                      onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#17251B] mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25] bg-white cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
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
                    Save Brand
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
