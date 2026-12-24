"use client";

import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { enquiryService } from "@/services/enquiryService";
import { Search, Mail, Phone, Building, CheckCircle2, Clock, Trash2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [daysFilter, setDaysFilter] = useState("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  const loadEnquiries = async () => {
    setLoading(true);
    try {
      const data = await enquiryService.getEnquiries();
      setEnquiries(data || []);
    } catch (err) {
      console.error("Failed to load enquiries:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();

    const handleNewLead = () => {
      loadEnquiries();
    };

    window.addEventListener("revorg_new_lead", handleNewLead);
    return () => window.removeEventListener("revorg_new_lead", handleNewLead);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await enquiryService.updateStatus(id, newStatus);
      toast.success(`Lead status updated to "${newStatus}"!`);
      loadEnquiries();
      if (selectedEnquiry && (selectedEnquiry._id === id || selectedEnquiry.id === id)) {
        setSelectedEnquiry({ ...selectedEnquiry, status: newStatus });
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const filteredEnquiries = enquiries.filter((e) => {
    const matchesSearch =
      e.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || e.status === statusFilter;
    let matchesDays = true;
    if (daysFilter !== "all" && e.createdAt) {
      const days = parseInt(daysFilter, 10);
      const cutoff = new Date();
      cutoff.setHours(0, 0, 0, 0);
      if (days > 1) cutoff.setDate(cutoff.getDate() - (days - 1));
      matchesDays = new Date(e.createdAt) >= cutoff;
    }
    return matchesSearch && matchesStatus && matchesDays;
  });

  return (
    <AdminLayout title="Lead Management" breadcrumbs={["Admin", "Enquiries"]}>
      <div className="space-y-6 font-sans">

        <div className="bg-white p-5 rounded-3xl border border-[#E9E1D2] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-serif font-bold text-[#103B25]">
              Lead Inquiries ({enquiries.length})
            </h3>
            <p className="text-xs text-[#77766D] mt-0.5">
              Review B2B quotes, company requirements, and lead lifecycle statuses
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#77766D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search leads by client or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-[#F8F3E9]/60 border border-[#E9E1D2] focus:outline-hidden focus:border-[#103B25]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl bg-[#F8F3E9]/60 border border-[#E9E1D2] text-[#17251B] focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={daysFilter}
              onChange={(e) => setDaysFilter(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl bg-[#F8F3E9]/60 border border-[#E9E1D2] text-[#17251B] focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Time</option>
              <option value="1">Today</option>
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* Enquiries Table */}
        <div className="bg-white rounded-3xl border border-[#E9E1D2] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F3E9] text-[#103B25] uppercase text-[10px] tracking-wider border-b border-[#E9E1D2]">
                <tr>
                  <th className="py-3.5 px-5 font-semibold">Lead ID</th>
                  <th className="py-3.5 px-5 font-semibold">Client Name</th>
                  <th className="py-3.5 px-5 font-semibold">Company</th>
                  <th className="py-3.5 px-5 font-semibold">Product / Item</th>
                  <th className="py-3.5 px-5 font-semibold">City / Location</th>
                  <th className="py-3.5 px-5 font-semibold">Quantity</th>
                  <th className="py-3.5 px-5 font-semibold">Lifecycle Status</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8F3E9]">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-xs text-[#77766D]">
                      Loading real leads from Catalog...
                    </td>
                  </tr>
                ) : filteredEnquiries.length > 0 ? (
                  filteredEnquiries.map((e) => (
                    <tr key={e._id || e.id} className="hover:bg-[#F8F3E9]/30 transition-colors">
                      <td className="py-4 px-5 font-mono font-medium text-[#103B25]">
                        {e._id?.slice(-8) || e.id}
                      </td>
                      <td className="py-4 px-5 font-semibold text-[#17251B]">
                        {e.name}
                        <span className="block text-[11px] text-[#77766D] font-normal">
                          {e.email} {e.phone ? `• ${e.phone}` : ""}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-[#17251B] font-medium">
                        <div>{e.company || "Independent Client"}</div>
                        {e.createdAt && (
                          <div className="text-[10.5px] text-[#77766D] mt-0.5 font-normal">
                            {new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-5 text-[#17251B] font-medium">
                        {e.product || e.category || "General Gifting"}
                      </td>
                      <td className="py-4 px-5 text-[#0b351e] font-semibold">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#0b351e]/5 border border-[#0b351e]/15 text-[11px]">
                          {e.location || e.city || "Pan India"}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-mono font-semibold text-[#103B25]">
                        {e.quantity || 50} pcs
                      </td>
                      <td className="py-4 px-5">
                        <select
                          value={e.status || "New"}
                          onChange={(opt) => handleStatusChange(e._id || e.id, opt.target.value)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-xl border cursor-pointer focus:outline-hidden ${
                            e.status === "New"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                              : e.status === "Contacted"
                              ? "bg-blue-50 text-blue-800 border-blue-200"
                              : e.status === "Completed"
                              ? "bg-gray-100 text-gray-800 border-gray-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Pending">Pending</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => setSelectedEnquiry(e)}
                          className="text-xs font-semibold text-[#103B25] hover:underline cursor-pointer"
                        >
                          View Message
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[#77766D]">
                      No leads match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: View Enquiry Message */}
        {selectedEnquiry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl border border-[#E9E1D2] p-6 sm:p-8 max-w-md w-full space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E9E1D2]">
                <h3 className="font-serif font-bold text-lg text-[#103B25]">
                  Enquiry from {selectedEnquiry.name}
                </h3>
                <button
                  onClick={() => setSelectedEnquiry(null)}
                  className="text-gray-400 hover:text-gray-700 text-lg"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2 text-xs text-[#17251B]">
                <p><strong>Company:</strong> {selectedEnquiry.company}</p>
                <p><strong>Email:</strong> {selectedEnquiry.email}</p>
                <p><strong>Phone:</strong> {selectedEnquiry.phone || "Not provided"}</p>
                <p><strong>Product / Item:</strong> <span className="text-[#0b351e] font-semibold">{selectedEnquiry.product || selectedEnquiry.category || "General Gifting"}</span></p>
                <p><strong>City / Delivery Location:</strong> <span className="text-[#0b351e] font-semibold">{selectedEnquiry.location || selectedEnquiry.city || "Pan India"}</span></p>
                <p><strong>Quantity:</strong> {selectedEnquiry.quantity} pcs</p>
                <p><strong>Budget:</strong> {selectedEnquiry.budget || "Flexible"}</p>
                <div className="mt-3 p-3 bg-[#F8F3E9] rounded-xl text-[#474a44] leading-relaxed">
                  <span className="font-bold block mb-1 text-[#103B25]">Client Message:</span>
                  {selectedEnquiry.message}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E9E1D2] flex justify-end">
                <button
                  onClick={() => setSelectedEnquiry(null)}
                  className="px-5 py-2 text-xs font-semibold bg-[#103B25] text-white rounded-xl hover:bg-[#174F32]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
