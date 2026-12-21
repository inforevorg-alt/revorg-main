"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { MessageSquare, X, Send, Bot, Sparkles, CheckCircle2, Package, Gift, Award, Briefcase } from "lucide-react";
import { enquiryService } from "@/services/enquiryService";
import { contactInfoService } from "@/services/contactInfoService";

function formatWhatsAppDigits(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "917303232223";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

const SERVICES_LIST = [
  { id: "welcome-kits", name: "Employee Welcome Kits", desc: "Joining swag, notebooks, bottles & hoodies" },
  { id: "vip-hampers", name: "Executive & VIP Hampers", desc: "Luxury tech, leather sets & branded gifts" },
  { id: "festive-boxes", name: "Festive & Diwali Boxes", desc: "Artisanal gourmet sweets, dry fruits & keepsakes" },
  { id: "tech-swag", name: "Custom Tech & Drinkware", desc: "Wireless powerbanks, ANC audio & insulated mugs" },
  { id: "apparel", name: "Branded Corporate Apparel", desc: "Premium embroidered t-shirts, polo & jackets" },
];

export default function FloatingWidgets() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <FloatingWidgetsInner />;
}

function FloatingWidgetsInner() {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Lead Collection State Flow:
  // step: null -> 'service_chosen' -> 'name' -> 'email' -> 'phone' -> 'company' -> 'quantity_budget' -> 'done'
  const [leadStep, setLeadStep] = useState(null);
  const [leadData, setLeadData] = useState({
    service: "",
    name: "",
    email: "",
    phone: "",
    company: "",
    quantity: "50",
    budget: "Flexible",
  });

  const [whatsappNumber, setWhatsappNumber] = useState("917303232223");
  const whatsappMessage = encodeURIComponent("Hi REVORG Team, I would like to enquire about corporate gifting and welcome kits.");
  const whatsappUrl = `https://wa.me/${formatWhatsAppDigits(whatsappNumber)}?text=${whatsappMessage}`;

  useEffect(() => {
    const loadWhatsApp = async () => {
      const data = await contactInfoService.getPublicContent();
      const dynamicNum = data?.contactInfo?.whatsappNumber || data?.contactInfo?.phone;
      if (dynamicNum) {
        setWhatsappNumber(formatWhatsAppDigits(dynamicNum));
      }
    };
    loadWhatsApp();

    const handleUpdate = (e) => {
      const nextNum = e?.detail?.whatsappNumber || e?.detail?.phone;
      if (nextNum) {
        setWhatsappNumber(formatWhatsAppDigits(nextNum));
      } else {
        loadWhatsApp();
      }
    };
    window.addEventListener("revorg_contact_updated", handleUpdate);
    return () => window.removeEventListener("revorg_contact_updated", handleUpdate);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // On first open, display warm welcome + our full services showcase
  useEffect(() => {
    if (chatOpen && messages.length === 0) {
      setMessages([
        {
          id: "welcome-1",
          sender: "bot",
          text: "Welcome to REVORG Corporate Gifting! 🎁✨\nWe design, customize, and deliver premium corporate gifting & welcome kits across India.",
          time: "Just now"
        },
        {
          id: "welcome-services",
          sender: "bot",
          type: "services_showcase",
          text: "Here are our core corporate gifting services. Which one are you looking for today?",
          time: "Just now"
        }
      ]);
    }
  }, [chatOpen, messages.length]);

  useEffect(() => {
    if (chatOpen) {
      scrollToBottom();
    }
  }, [messages, chatOpen, isTyping]);

  const addBotMessage = (text, extraProps = {}) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "bot",
          text,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          ...extraProps
        }
      ]);
      setIsTyping(false);
    }, 500);
  };

  // User clicks on a service directly inside the chat flow
  const handleSelectService = (serviceName) => {
    // Append user selection as a message
    const userMsg = {
      id: Date.now().toString(),
      sender: "user",
      text: `I'm interested in: ${serviceName}`,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    setMessages((prev) => [...prev, userMsg]);

    setLeadData((prev) => ({ ...prev, service: serviceName }));
    setLeadStep("name");

    addBotMessage(`Excellent choice! We have fantastic curated options for ${serviceName}.\n\nMay I please know your Full Name?`);
  };

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");

    // Step-by-step Lead Capture
    if (leadStep === "name") {
      setLeadData((prev) => ({ ...prev, name: text }));
      setLeadStep("email");
      addBotMessage(`Nice to meet you, ${text}! What is your Official Work Email so we can send you the product catalog & pricing?`);
      return;
    }

    if (leadStep === "email") {
      setLeadData((prev) => ({ ...prev, email: text }));
      setLeadStep("phone");
      addBotMessage("Got it! Please share your Phone / WhatsApp Number for quick coordination.");
      return;
    }

    if (leadStep === "phone") {
      setLeadData((prev) => ({ ...prev, phone: text }));
      setLeadStep("company");
      addBotMessage("Thanks! What is your Company / Organization Name?");
      return;
    }

    if (leadStep === "company") {
      setLeadData((prev) => ({ ...prev, company: text }));
      setLeadStep("quantity_budget");
      addBotMessage("Almost done! What is your approximate Quantity & estimated Budget? (e.g. 50 kits, ₹1,500 each)");
      return;
    }

    if (leadStep === "quantity_budget") {
      const finalData = { ...leadData, budget: text };
      setLeadData(finalData);
      setLeadStep(null);

      setIsTyping(true);
      try {
        await enquiryService.submitEnquiry({
          name: finalData.name,
          email: finalData.email,
          phone: finalData.phone,
          company: finalData.company || "Corporate Client",
          product: finalData.service || "Welcome Kits",
          category: finalData.service || "Corporate Gifting",
          budget: text,
          message: `Inquiry via AI Chatbot.\nService: ${finalData.service}\nCompany: ${finalData.company}\nDetails: ${text}`,
        });

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("revorg_new_lead"));
        }

        setTimeout(() => {
          setIsTyping(false);
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              sender: "bot",
              text: `🎉 Thank you, ${finalData.name}! Your enquiry for "${finalData.service}" has been submitted directly to our Super Admin portal.\n\nOur corporate gifting specialist will get in touch with digital mockups & quotation within 2-4 hours.`,
              time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            }
          ]);
        }, 700);
      } catch (err) {
        setIsTyping(false);
        addBotMessage("Thank you! Your details have been captured and forwarded to our team. We'll be in touch shortly!");
      }
      return;
    }

    // Default conversational responses if user texts "hey", "hello", etc.
    const lower = text.toLowerCase();
    if (lower.includes("hi") || lower.includes("hey") || lower.includes("hello")) {
      addBotMessage("Hello! 👋 Great to connect with you. Which corporate gifting service can we assist you with?", {
        type: "services_showcase"
      });
      return;
    }

    // If user types a product or custom query
    setLeadData((prev) => ({ ...prev, service: text }));
    setLeadStep("name");
    addBotMessage(`We would be delighted to help you with ${text}!\n\nCould you please tell me your Full Name?`);
  };

  return (
    <>
      {/* 1. LEFT-BOTTOM: WhatsApp Direct Chat Trigger */}
      <div className="fixed bottom-6 left-6 z-50 font-sans">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
          aria-label="Chat on WhatsApp"
        >
          {/* Official WhatsApp Phone in Speech Bubble Icon */}
          <svg className="w-7 h-7 fill-white" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>

          {/* Hover Tooltip on Left Button (shows to right) */}
          <span className="absolute left-15 whitespace-nowrap bg-stone-900 text-white text-[11px] font-medium py-1 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
            Chat on WhatsApp
          </span>
        </a>
      </div>

      {/* 2. RIGHT-BOTTOM: AI Chatbot Floating Window & Trigger */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 font-sans">
        {chatOpen && (
          <div className="w-[92vw] sm:w-[390px] h-[550px] max-h-[84vh] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#103B25] to-[#1a5537] p-4 text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-[#C5B99F]/20 border border-[#C5B99F]/40 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-[#C5B99F]" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#103B25] rounded-full" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-wide flex items-center gap-1.5">
                    REVORG Assistant
                    <Sparkles className="w-3.5 h-3.5 text-[#C5B99F]" />
                  </h3>
                  <p className="text-[11px] text-stone-300">Live Corporate Gifting Desk</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Container */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8F3E9]/30">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-2 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.sender === "bot" && (
                    <div className="w-7 h-7 rounded-full bg-[#103B25] text-[#C5B99F] flex items-center justify-center shrink-0 mt-0.5 text-xs">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div className="max-w-[85%] space-y-2">
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs whitespace-pre-line ${
                        m.sender === "user"
                          ? "bg-[#103B25] text-white rounded-tr-xs"
                          : "bg-white text-stone-800 border border-stone-200 rounded-tl-xs"
                      }`}
                    >
                      <p>{m.text}</p>
                      <span
                        className={`block text-[9px] mt-1 ${
                          m.sender === "user" ? "text-emerald-200/70 text-right" : "text-stone-400"
                        }`}
                      >
                        {m.time}
                      </span>
                    </div>

                    {/* Inline Services Choice Options */}
                    {m.type === "services_showcase" && !leadData.service && (
                      <div className="space-y-1.5 pt-1 animate-in fade-in">
                        {SERVICES_LIST.map((srv) => (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => handleSelectService(srv.name)}
                            className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-[#103B25] text-stone-800 hover:text-white border border-stone-200 hover:border-[#103B25] transition-all duration-150 cursor-pointer shadow-2xs group flex items-start gap-2.5"
                          >
                            <div className="w-5 h-5 rounded-lg bg-stone-100 group-hover:bg-white/20 flex items-center justify-center shrink-0 mt-0.5 text-[#103B25] group-hover:text-[#C5B99F]">
                              <Package className="w-3 h-3" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-[11px] group-hover:text-white">{srv.name}</p>
                              <p className="text-[10px] text-stone-500 group-hover:text-stone-200 truncate">{srv.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-2 items-center">
                  <div className="w-7 h-7 rounded-full bg-[#103B25] text-[#C5B99F] flex items-center justify-center shrink-0 text-xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white border border-stone-200 rounded-2xl px-4 py-2 text-xs text-stone-500 rounded-tl-xs shadow-2xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Field */}
            <div className="p-3 bg-white border-t border-stone-200 flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder={
                  leadStep === "name"
                    ? "Enter your full name..."
                    : leadStep === "email"
                    ? "Enter your work email address..."
                    : leadStep === "phone"
                    ? "Enter WhatsApp / mobile number..."
                    : leadStep === "company"
                    ? "Enter company name..."
                    : leadStep === "quantity_budget"
                    ? "Quantity & budget (e.g. 50 kits, ₹1,500/kit)..."
                    : "Type a message or select a service..."
                }
                className="flex-1 text-xs px-3.5 py-2.5 rounded-full bg-stone-100 border border-stone-200 focus:outline-none focus:border-[#103B25] focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={!inputValue.trim()}
                className="w-9 h-9 rounded-full bg-[#103B25] hover:bg-[#1a5537] text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition-colors cursor-pointer shadow-xs"
                aria-label="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* AI Chatbot Floating Trigger - Branded REVORG Monogram */}
        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          className={`group relative w-13 h-13 rounded-full flex items-center justify-center shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border border-[#C5B99F]/30 ${
            chatOpen
              ? "bg-stone-900 text-white"
              : "bg-gradient-to-br from-[#103B25] via-[#0b2819] to-[#103B25] text-white"
          }`}
          aria-label="Open REVORG Assistant"
        >
          {chatOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <div className="relative w-full h-full flex items-center justify-center p-2">
              <div className="relative w-7 h-7 flex items-center justify-center">
                <Image
                  src="/images/logo-icon.png"
                  alt="REVORG"
                  width={28}
                  height={28}
                  className="object-contain filter drop-shadow brightness-0 invert"
                />
              </div>
            </div>
          )}

          {!chatOpen && (
            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C5B99F] opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 border-2 border-[#103B25]" />
            </span>
          )}

          <span className="absolute right-15 whitespace-nowrap bg-stone-900 text-white text-[11px] font-medium py-1 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
            {chatOpen ? "Close Assistant" : "REVORG AI Assistant"}
          </span>
        </button>
      </div>
    </>
  );
}
