"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  Home,
  Package,
  Layers,
  Inbox,
  Users,
  FileSpreadsheet,
  MessageSquareQuote,
  Building2,
  MapPin,
  Mail,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  X,
  Sliders,
  HelpCircle,
  Sparkles,
  GitPullRequest,
  MousePointerClick,
  FileText,
  BookOpen,
  UserCheck,
  Milestone,
  PhoneCall
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const sidebarMenuItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  {
    name: "Homepage",
    href: "/admin/homepage",
    icon: Home,
    hasSubmenu: true,
    submenus: [
      { name: "Hero Section", href: "/admin/homepage?tab=hero", icon: Sliders },
      { name: "Why Choose Us", href: "/admin/homepage?tab=why-choose", icon: Sparkles },
      { name: "How It Works", href: "/admin/homepage?tab=how-it-works", icon: GitPullRequest },
      { name: "FAQs", href: "/admin/homepage?tab=faqs", icon: HelpCircle },
      { name: "CTA / Quote Banner", href: "/admin/homepage?tab=cta", icon: MousePointerClick },
    ],
  },
  {
    name: "Our Story",
    href: "/admin/our-story",
    icon: BookOpen,
    hasSubmenu: true,
    submenus: [
      { name: "Hero Philosophy", href: "/admin/our-story?tab=hero", icon: Sliders },
      { name: "Journey & Mission", href: "/admin/our-story?tab=mission", icon: Sparkles },
      { name: "Milestones Timeline", href: "/admin/our-story?tab=milestones", icon: Milestone },
      { name: "Founder Note & Vision", href: "/admin/our-story?tab=founder", icon: UserCheck },
      { name: "CTA Banner", href: "/admin/our-story?tab=cta", icon: MousePointerClick },
    ],
  },
  {
    name: "Contact Us",
    href: "/admin/contact-us",
    icon: PhoneCall,
  },
  { name: "Blogs & Editorial", href: "/admin/blogs", icon: FileText },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Categories", href: "/admin/categories", icon: Layers },
  { name: "Subcategories", href: "/admin/subcategories", icon: Layers },
  { name: "Enquiries", href: "/admin/enquiries", icon: Inbox },
  { name: "Cities (SEO)", href: "/admin/cities", icon: MapPin },
  { name: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
  { name: "Brands", href: "/admin/brands", icon: Building2 },
  { name: "Newsletter", href: "/admin/newsletter", icon: Mail },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [homepageMenuOpen, setHomepageMenuOpen] = useState(
    pathname?.startsWith("/admin/homepage")
  );
  const [ourStoryMenuOpen, setOurStoryMenuOpen] = useState(
    pathname?.startsWith("/admin/our-story")
  );

  const handleLinkClick = () => {
    if (mobileOpen) setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-[#103B25] text-[#F8F3E9] transition-all duration-300 border-r border-[#174F32] ${
          collapsed ? "w-20" : "w-64"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Top Branding Area */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-[#174F32] shrink-0">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-3 overflow-hidden select-none"
            onClick={handleLinkClick}
          >
            {collapsed ? (
              <div className="relative w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0 border border-[#2E7D52]/40 shadow-sm transition-transform hover:scale-105">
                <Image
                  src="/images/logo-icon.png"
                  alt="REVORG"
                  width={34}
                  height={34}
                  priority
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="flex flex-col">
                <div className="relative h-9 w-36 flex items-center justify-start">
                  <Image
                    src="/logos/revorg-logo-white.png"
                    alt="REVORG"
                    fill
                    priority
                    className="object-contain object-left"
                  />
                </div>
                <span className="text-[9px] tracking-widest uppercase text-[#C5B99F] font-semibold pl-0.5 mt-0.5">
                  Super Admin
                </span>
              </div>
            )}
          </Link>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-[#174F32] lg:hidden"
            aria-label="Close mobile menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu Links */}
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-1.5 scrollbar-thin">
          {sidebarMenuItems.map((item) => {
            const Icon = item.icon;
            const hasSub = item.hasSubmenu;
            const isHp = item.href === "/admin/homepage";
            const isOs = item.href === "/admin/our-story";
            const isOpen = isHp ? homepageMenuOpen : isOs ? ourStoryMenuOpen : false;
            const isActive = hasSub
              ? pathname?.startsWith(item.href)
              : pathname === item.href;

            if (hasSub) {
              return (
                <div key={item.name} className="space-y-1">
                  <div
                    onClick={() => {
                      if (collapsed) setCollapsed(false);
                      if (isHp) setHomepageMenuOpen(!homepageMenuOpen);
                      if (isOs) setOurStoryMenuOpen(!ourStoryMenuOpen);
                    }}
                    className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 select-none cursor-pointer ${
                      isActive
                        ? "bg-[#174F32] text-white font-semibold shadow-xs border border-[#2E7D52]/40"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    } ${collapsed ? "justify-center px-0" : ""}`}
                    title={collapsed ? item.name : undefined}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Icon
                        className={`w-4.5 h-4.5 shrink-0 transition-transform duration-200 ${
                          isActive
                            ? "text-[#C5B99F] scale-110"
                            : "text-white/70 group-hover:text-white group-hover:scale-105"
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.name}</span>}
                    </div>
                    {!collapsed && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 text-white/60 ${
                          isOpen ? "rotate-180 text-white" : ""
                        }`}
                      />
                    )}
                  </div>

                  {/* Dropdown / Accordion Submenu */}
                  {!collapsed && isOpen && (
                    <div className="pl-4 pr-1 py-1 space-y-1 border-l-2 border-[#2E7D52]/40 ml-3.5">
                      {item.submenus.map((sub) => {
                        const SubIcon = sub.icon;
                        return (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            onClick={handleLinkClick}
                            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[11px] text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                          >
                            <SubIcon className="w-3.5 h-3.5 text-[#C5B99F]" />
                            <span className="truncate">{sub.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className={`group flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 select-none ${
                  isActive
                    ? "bg-[#174F32] text-white font-semibold shadow-xs border border-[#2E7D52]/40"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                } ${collapsed ? "justify-center px-0" : ""}`}
                title={collapsed ? item.name : undefined}
              >
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 transition-transform duration-200 ${
                    isActive ? "text-[#C5B99F] scale-110" : "text-white/70 group-hover:text-white group-hover:scale-105"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom User & Logout Area */}
        <div className="p-3 border-t border-[#174F32] shrink-0 space-y-2 bg-[#0c2f1d]">
          {/* Collapse toggle (desktop only) */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-full items-center justify-center p-2 rounded-xl text-white/70 hover:text-white hover:bg-[#174F32] transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          {/* User brief */}
          {!collapsed && user && (
            <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-[#C5B99F]">
                <Image
                  src={user.avatar || "/images/team/founder.jpg"}
                  alt={user.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate">{user.name}</span>
                <span className="text-[10px] text-[#C5B99F] truncate">{user.role}</span>
              </div>
            </div>
          )}

          {/* Logout Action */}
          <button
            type="button"
            onClick={logout}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-red-200 hover:text-white hover:bg-red-900/40 transition-colors cursor-pointer ${
              collapsed ? "justify-center px-0" : ""
            }`}
            title="Logout of admin"
          >
            <LogOut className="w-4.5 h-4.5 shrink-0 text-red-300" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
