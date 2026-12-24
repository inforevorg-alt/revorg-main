"use client";

import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import {
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  Save,
  CheckCircle,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Send,
  MessageCircle,
  Sliders,
} from "lucide-react";
import { contactInfoService } from "@/services/contactInfoService";
import toast from "react-hot-toast";

export default function AdminContactUsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [content, setContent] = useState({
    hero: {
      badge: "GET IN TOUCH",
      title: "Let’s Craft Your Corporate Gifting",
      description:
        "Whether you need customized employee welcome kits, executive VIP hampers, or festive brand boxes, our team is here to assist.",
    },
    contactInfo: {
      tag: "CONTACT INFORMATION",
      title: "We’d Love to Hear From You.",
      description:
        "Reach out for bespoke quotations, product catalogs, sample box requests, or warehouse dispatch inquiries.",
      email: "Info.revorg@gmail.com",
      phone: "+91 73032 32223",
      whatsappNumber: "917303232223",
      address:
        "6904, Nabi Karim Rd. Bagichi Allauddin, Paharganj, New Delhi 110055",
      businessHours: "Monday – Saturday: 9:30 AM – 7:00 PM IST",
    },
    formSection: {
      badge: "SEND A DIRECT MESSAGE",
      title: "How Can We Assist Your Brand?",
      description:
        "Fill out the form below and an account manager will respond with recommendations and pricing within 4 hours.",
      submitButtonText: "Send Message",
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await contactInfoService.getAdminContent();
      if (data) {
        setContent(data);
      }
    } catch (err) {
      console.error("Error loading Contact content:", err);
      setErrorMessage("Failed to load contact information.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setErrorMessage("");
      const updated = await contactInfoService.updateContent(content);
      if (updated) {
        setContent(updated);
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("revorg_contact_updated", {
            detail: content.contactInfo,
          })
        );
      }
      setSaveSuccess(true);
      toast.success("Contact & WhatsApp details updated and live!");
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error("Error saving Contact info:", err);
      toast.error("Failed to update contact info.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Contact Us Customizer" breadcrumbs={["Admin", "Contact Us"]}>
      <div className="space-y-6 w-full pb-16">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-3xl border border-[#E9E1D2] shadow-xs">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#103B25] uppercase tracking-wider mb-1">
              <span>Page Customizer</span>
              <span className="text-stone-300">•</span>
              <span className="text-amber-700">Contact Us</span>
            </div>
            <h1 className="text-2xl font-serif font-bold text-stone-900">
              Customize Contact Us Page
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Update office address, support phone/WhatsApp, corporate email, working hours and form banners.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Live Page</span>
            </a>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-[#103B25] text-white hover:bg-[#0c2f1d] transition-all shadow-sm hover:shadow-md cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Feedback Alerts */}
        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Contact details updated successfully and are now live on /contact!</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white p-12 rounded-3xl border border-[#E9E1D2] text-center text-xs text-stone-500">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#103B25]" />
            Loading Contact configuration...
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. HERO HEADER */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E9E1D2] shadow-xs space-y-5">
              <div className="border-b border-stone-100 pb-3 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#103B25]" />
                <h3 className="text-base font-semibold text-stone-900">Hero Banner Header</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Eyebrow Badge Text
                  </label>
                  <input
                    type="text"
                    value={content.hero?.badge || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, badge: e.target.value },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Main Headline
                  </label>
                  <input
                    type="text"
                    value={content.hero?.title || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, title: e.target.value },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Description Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={content.hero?.description || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, description: e.target.value },
                      })
                    }
                    className="w-full text-xs p-3 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>
              </div>
            </div>

            {/* 2. DIRECT CONTACT DETAILS */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E9E1D2] shadow-xs space-y-5">
              <div className="border-b border-stone-100 pb-3 flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#103B25]" />
                <h3 className="text-base font-semibold text-stone-900">
                  Contact Information & Coordinates
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Section Tag
                  </label>
                  <input
                    type="text"
                    value={content.contactInfo?.tag || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contactInfo: { ...content.contactInfo, tag: e.target.value },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={content.contactInfo?.title || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contactInfo: { ...content.contactInfo, title: e.target.value },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Section Subtitle
                  </label>
                  <input
                    type="text"
                    value={content.contactInfo?.description || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contactInfo: {
                          ...content.contactInfo,
                          description: e.target.value,
                        },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Corporate Email Address
                  </label>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-stone-400 shrink-0" />
                    <input
                      type="email"
                      value={content.contactInfo?.email || ""}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contactInfo: { ...content.contactInfo, email: e.target.value },
                        })
                      }
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Phone Number (Call Support)
                  </label>
                  <div className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-stone-400 shrink-0" />
                    <input
                      type="text"
                      value={content.contactInfo?.phone || ""}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contactInfo: { ...content.contactInfo, phone: e.target.value },
                        })
                      }
                      placeholder="e.g. +91 73032 32223"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                    />
                  </div>
                </div>

                {/* Social Media Links */}
                <div className="md:col-span-2 pt-3 border-t border-stone-100">
                  <p className="text-xs font-bold text-[#103B25] mb-3">Social Media Links (Footer Icons)</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { key: "linkedin", label: "LinkedIn URL", placeholder: "https://linkedin.com/company/..." },
                      { key: "instagram", label: "Instagram URL", placeholder: "https://instagram.com/..." },
                      { key: "youtube", label: "YouTube URL", placeholder: "https://youtube.com/@..." },
                      { key: "facebook", label: "Facebook URL", placeholder: "https://facebook.com/..." },
                    ].map((item) => (
                      <div key={item.key}>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          {item.label}
                        </label>
                        <input
                          type="url"
                          placeholder={item.placeholder}
                          value={content.contactInfo?.socialLinks?.[item.key] || ""}
                          onChange={(e) =>
                            setContent({
                              ...content,
                              contactInfo: {
                                ...content.contactInfo,
                                socialLinks: {
                                  ...(content.contactInfo?.socialLinks || {}),
                                  [item.key]: e.target.value,
                                },
                              },
                            })
                          }
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    WhatsApp Number (Floating Chat Button &amp; Direct Enquiries)
                  </label>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                    <input
                      type="text"
                      value={content.contactInfo?.whatsappNumber || ""}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contactInfo: { ...content.contactInfo, whatsappNumber: e.target.value },
                        })
                      }
                      placeholder="e.g. 917303232223 or 7303232223"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                    />
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Enter 10-digit mobile number or with country code (e.g. <code>917303232223</code>). Updates the live WhatsApp chat button across the website.
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Headquarters Studio Address
                  </label>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-2.5" />
                    <textarea
                      rows={2}
                      value={content.contactInfo?.address || ""}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contactInfo: { ...content.contactInfo, address: e.target.value },
                        })
                      }
                      className="w-full text-xs p-3 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Business Hours
                  </label>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                    <input
                      type="text"
                      value={content.contactInfo?.businessHours || ""}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contactInfo: {
                            ...content.contactInfo,
                            businessHours: e.target.value,
                          },
                        })
                      }
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. MESSAGE FORM SECTION */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E9E1D2] shadow-xs space-y-5">
              <div className="border-b border-stone-100 pb-3 flex items-center gap-2">
                <Send className="w-4 h-4 text-[#103B25]" />
                <h3 className="text-base font-semibold text-stone-900">
                  Form Banner & Response Guarantee
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Form Eyebrow Tag
                  </label>
                  <input
                    type="text"
                    value={content.formSection?.badge || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        formSection: { ...content.formSection, badge: e.target.value },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Form Heading
                  </label>
                  <input
                    type="text"
                    value={content.formSection?.title || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        formSection: { ...content.formSection, title: e.target.value },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Form Tagline (e.g. response within 4 hours)
                  </label>
                  <textarea
                    rows={2}
                    value={content.formSection?.description || ""}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        formSection: {
                          ...content.formSection,
                          description: e.target.value,
                        },
                      })
                    }
                    className="w-full text-xs p-3 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Submit Button Label
                  </label>
                  <input
                    type="text"
                    value={content.formSection?.submitButtonText || "Send Message"}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        formSection: {
                          ...content.formSection,
                          submitButtonText: e.target.value,
                        },
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-[#103B25]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
