"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminLayout from "@/components/admin/AdminLayout";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { uploadService } from "@/services/uploadService";
import { Plus, Search, Filter, Edit2, Trash2, CheckCircle2, X, AlertCircle, Upload, Loader2, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [alertMsg, setAlertMsg] = useState("");
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    category: "Welcome Kits",
    price: "",
    moq: 25,
    description: "",
    image: "/images/products/insulated-bottle-hd.png",
    status: "Active",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodList, catList] = await Promise.all([
        productService.getProducts(),
        categoryService.getCategories(),
      ]);
      setProducts(prodList || []);
      setCategories(catList || []);
    } catch (err) {
      console.error("Failed to load products from Atlas:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(""), 4000);
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      if (res?.url) {
        setFormData((prev) => ({ ...prev, image: res.url }));
        toast.success("Product image uploaded successfully!");
      }
    } catch (err) {
      toast.error(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const res = await uploadService.uploadImage(file);
        if (res?.url) urls.push(res.url);
      }
      if (urls.length > 0) {
        setFormData((prev) => ({
          ...prev,
          gallery: [...(prev.gallery || []), ...urls],
        }));
        toast.success(`${urls.length} gallery image(s) uploaded!`);
      }
    } catch (err) {
      toast.error(`Gallery upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      category: categories[0]?.name || "Welcome Kits",
      price: "",
      moq: 25,
      description: "",
      image: "/images/products/insulated-bottle-hd.png",
      status: "Active",
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      category: p.category,
      subcategory: p.subcategory || "",
      price: p.price,
      moq: p.moq || 25,
      description: p.description || "",
      image: p.image || "/images/products/insulated-bottle-hd.png",
      gallery: Array.isArray(p.gallery) ? p.gallery : [],
      status: p.status || "Active",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const id = editingProduct._id || editingProduct.id;
        await productService.updateProduct(id, {
          ...formData,
          price: Number(formData.price),
          moq: Number(formData.moq),
        });
        toast.success("Product updated in live Catalog!");
      } else {
        await productService.createProduct({
          ...formData,
          price: Number(formData.price) || 990,
          moq: Number(formData.moq) || 25,
        });
        toast.success("New product created in live Catalog!");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(`Operation failed: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    try {
      await productService.deleteProduct(id);
      toast.success("Product deleted from Catalog!");
      setDeleteConfirmId(null);
      loadData();
    } catch (err) {
      toast.error(`Delete failed: ${err.message}`);
    }
  };

  return (
    <AdminLayout title="Product Management " breadcrumbs={["Admin", "Products"]}>
      <div className="space-y-6 font-sans">
        {/* Live Database Feedback */}
        {alertMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2 text-xs font-semibold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{alertMsg}</span>
          </div>
        )}

        {/* Controls: Search, Filter, Add */}
        <div className="bg-white p-5 rounded-3xl border border-[#E9E1D2] shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-serif font-bold text-[#103B25]">
              Catalogue Merchandise ({products.length})
            </h3>
            <p className="text-xs text-[#77766D] mt-0.5">
              Manage custom branding gifts, pricing, MOQ, and catalog availability
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-[#77766D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-[#F8F3E9]/60 border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl bg-[#F8F3E9]/60 border border-[#E9E1D2] text-[#17251B] focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c._id || c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-[#103B25] hover:bg-[#174F32] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap ml-auto sm:ml-0"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>
        </div>

        {/* Product Table */}
        <div className="bg-white rounded-3xl border border-[#E9E1D2] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F3E9] text-[#103B25] uppercase text-[10px] tracking-wider border-b border-[#E9E1D2]">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">Image</th>
                  <th className="py-3.5 px-6 font-semibold">Product Name</th>
                  <th className="py-3.5 px-6 font-semibold">Category</th>
                  <th className="py-3.5 px-6 font-semibold">Price</th>
                  <th className="py-3.5 px-6 font-semibold">MOQ</th>
                  <th className="py-3.5 px-6 font-semibold">Status</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8F3E9]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[#77766D]">
                      Fetching products from Catalog cluster...
                    </td>
                  </tr>
                ) : filteredProducts.length > 0 ? (
                  filteredProducts.map((p) => (
                    <tr key={p._id || p.id} className="hover:bg-[#F8F3E9]/30 transition-colors">
                      <td className="py-3 px-6">
                        <div className="relative w-12 h-12 rounded-xl bg-[#F8F3E9] border border-[#E9E1D2] overflow-hidden flex items-center justify-center p-1">
                          <Image
                            src={p.image || "/images/products/insulated-bottle-hd.png"}
                            alt={p.name}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-[#17251B] max-w-xs">
                        {p.name}
                        <span className="block text-[10px] text-[#77766D] font-normal font-mono truncate">
                          ID: {p._id || p.id}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-[#17251B] font-medium">{p.category}</td>
                      <td className="py-4 px-6 font-mono font-bold text-[#103B25]">₹{p.price}</td>
                      <td className="py-4 px-6 font-mono text-[#77766D]">{p.moq || 25} pcs</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            p.status === "Active"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          {p.status || "Active"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 text-[#103B25] hover:bg-[#F8F3E9] rounded-lg transition-colors cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(p._id || p.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[#77766D]">
                      No products found. Add a new product to Catalog above!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Add/Edit Product */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl border border-[#E9E1D2] shadow-2xl p-6 sm:p-8 w-full max-w-lg animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E9E1D2]">
                <h3 className="font-serif text-xl font-bold text-[#103B25]">
                  {editingProduct ? "Edit Product " : "Add New Product "}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700 text-lg">
                  ✕
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Luxury Velvet Onboarding Box"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#17251B] mb-1">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value, subcategory: "" })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25] bg-white cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c._id || c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#17251B] mb-1">Subcategory</label>
                    <select
                      value={formData.subcategory || ""}
                      onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25] bg-white cursor-pointer"
                    >
                      <option value="">Select Subcategory (Optional)</option>
                      {(categories.find((c) => c.name === formData.category)?.subcategories || []).map((sub) => (
                        <option key={sub.slug || sub.name} value={sub.name}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#17251B] mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="1850"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#17251B] mb-1">Minimum Order Qty (MOQ)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="25"
                      value={formData.moq}
                      onChange={(e) => setFormData({ ...formData, moq: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#17251B] mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25] bg-white cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Product Image</label>
                  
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

                  {/* Multiple Gallery Images */}
                  <div className="pt-2">
                    <label className="block font-semibold text-[#17251B] mb-1">
                      Gallery Images <span className="text-[11px] font-normal text-[#77766D]">(Multiple for auto-scroll)</span>
                    </label>
                    <label className="inline-flex items-center gap-2 px-3 py-2 border border-dashed border-[#103B25]/40 rounded-xl bg-[#F8F3E9]/50 hover:bg-[#F8F3E9] cursor-pointer text-xs font-medium text-[#17251B] mb-2">
                      <Upload className="w-3.5 h-3.5 text-[#103B25]" />
                      <span>Upload Multiple Images</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploading}
                        onChange={handleGalleryUpload}
                        className="hidden"
                      />
                    </label>
                    {(formData.gallery || []).length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-1">
                        {formData.gallery.map((url, idx) => (
                          <div key={idx} className="relative w-12 h-12 rounded-lg overflow-hidden border border-[#E9E1D2]">
                            <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  gallery: prev.gallery.filter((_, i) => i !== idx),
                                }))
                              }
                              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Or Manual URL / Preview */}
                  <div className="flex items-center gap-2">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#E9E1D2] bg-gray-50 shrink-0">
                      {formData.image ? (
                        <Image
                          src={formData.image}
                          alt="Preview"
                          fill
                          className="object-cover"
                          unoptimized={formData.image.startsWith("http")}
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
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#17251B] mb-1">Product Description</label>
                  <textarea
                    rows={3}
                    placeholder="Describe material, customization capabilities, and box components..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                    {editingProduct ? "Save Changes" : "Save "}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Delete Confirmation */}
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl border border-[#E9E1D2] p-6 max-w-sm w-full text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#17251B]">Delete from Catalog?</h3>
              <p className="text-xs text-[#77766D]">
                This will permanently remove the product from your catalog and storefront.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#77766D] border border-[#E9E1D2] rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="px-4 py-2 text-xs font-semibold bg-rose-600 text-white rounded-xl hover:bg-rose-700"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
