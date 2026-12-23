"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Search,
  ArrowRight,
  Menu,
  PackageCheck,
  Gift,
  Shirt,
  CalendarCheck,
} from "lucide-react";
import Container from "@/components/common/Container";
import BrandLogo from "@/components/layout/BrandLogo";
import Button from "@/components/common/Button";
import MobileMenu from "@/components/layout/MobileMenu";
import { navigationLinks } from "@/data/navigation";
import { categoryService } from "@/services/categoryService";

const iconMap = {
  PackageCheck,
  Gift,
  Shirt,
  CalendarCheck,
};

export default function Navbar({ onQuoteClick }) {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [liveCategories, setLiveCategories] = useState([]);

  useEffect(() => {
    categoryService
      .getCategories()
      .then((cats) => {
        if (Array.isArray(cats)) {
          setLiveCategories(cats.filter((c) => c.status !== "Inactive"));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.body.style.overflow = activeDropdown ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeDropdown]);

  const navItems = navigationLinks.map((link) => {
    if (link.name === "Categories" && liveCategories.length > 0) {
      return {
        ...link,
        hasDropdown: true,
        dropdownItems: liveCategories.map((c) => {
          const catSlug = c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
          return {
            name: c.name,
            slug: catSlug,
            desc: c.description || "",
            icon: "Gift",
            href: `/products/${catSlug}`,
            subcategories: c.subcategories || [],
          };
        }),
      };
    }
    return link;
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      if (scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-white/98 shadow-md border-b border-[#e4ddcf]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <Container className="flex items-center justify-between h-20 md:h-24">
        {/* Left: Official REVORG Logo - Enhanced height for Navbar */}
        <div className="shrink-0 flex items-center py-2">
          <BrandLogo variant="dark" imgClassName="h-14 md:h-16 lg:h-20" width={300} height={85} />
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-8">
          {navItems.map((link) => (
            <div
              key={link.name}
              className="relative py-2 group"
              onMouseEnter={() => link.hasDropdown && setActiveDropdown(link.name)}
              onMouseLeave={() => link.hasDropdown && setActiveDropdown(null)}
            >
              <Link
                href={link.href}
                className={`text-[13px] md:text-sm uppercase tracking-[0.08em] font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  link.active
                    ? "text-[#0b351e]"
                    : "text-[#17251b] hover:text-[#0b351e]"
                }`}
              >
                <span>{link.name}</span>
                {link.hasDropdown && (
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#77766d] transition-transform duration-200 ${
                      activeDropdown === link.name ? "rotate-180 text-[#0b351e]" : "group-hover:rotate-180"
                    }`}
                  />
                )}
              </Link>

              {/* Rich Dropdown Menu: 5 items per column, then start next column from top */}
              {link.hasDropdown && activeDropdown === link.name && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 bg-white border border-[#e4ddcf] rounded-2xl shadow-2xl p-3 pt-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200 w-[520px]">
                  <div className="grid grid-cols-2 gap-3">
                    {/* Left: Categories */}
                    <div className="space-y-1 pr-2 border-r border-[#e4ddcf]">
                      {link.dropdownItems.map((item, idx) => {
                        const IconComponent = iconMap[item.icon] || Gift;
                        const isHovered = (hoveredCategory || link.dropdownItems[0]?.name) === item.name;
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onMouseEnter={() => setHoveredCategory(item.name)}
                            onClick={() => setActiveDropdown(null)}
                            className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl transition-all duration-150 ${
                              isHovered ? "bg-[#faf6ee] text-[#0b351e]" : "hover:bg-[#faf6ee]/60 text-[#17251b]"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isHovered ? "bg-[#0b351e] text-white" : "bg-[#f0eadf] text-[#0b351e]"
                              }`}>
                                <IconComponent className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-xs font-semibold truncate">{item.name}</span>
                            </div>
                            <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-[#77766d] shrink-0" />
                          </Link>
                        );
                      })}
                    </div>

                    {/* Right: Subcategories of hovered category */}
                    <div className="pl-1 flex flex-col justify-between">
                      {(() => {
                        const activeCat =
                          link.dropdownItems.find((i) => i.name === hoveredCategory) ||
                          link.dropdownItems[0];
                        if (!activeCat) return null;
                        const subs = activeCat.subcategories || [];
                        return (
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#77766d] px-2 mb-2">
                              {activeCat.name}
                            </div>
                            {subs.length > 0 ? (
                              <div className="space-y-1">
                                {subs.map((sub) => {
                                  const subSlug = sub.slug || sub.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
                                  return (
                                    <Link
                                      key={subSlug}
                                      href={`/products/${activeCat.slug || encodeURIComponent(activeCat.name)}/${subSlug}`}
                                      onClick={() => setActiveDropdown(null)}
                                      className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium text-[#17251b] hover:bg-[#faf6ee] hover:text-[#0b351e] transition-colors"
                                    >
                                      <span>{sub.name}</span>
                                      <ArrowRight className="w-3 h-3 text-[#0b351e]" />
                                    </Link>
                                  );
                                })}
                              </div>
                            ) : (
                              <Link
                                href={activeCat.href}
                                onClick={() => setActiveDropdown(null)}
                                className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium text-[#0b351e] bg-[#faf6ee] hover:bg-[#f0eadf] transition-colors"
                              >
                                <span>Explore {activeCat.name}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Dropdown footer teaser */}
                  <div className="mt-2.5 pt-2 border-t border-[#f0eadf] px-3 py-1 flex items-center justify-between text-[11px] text-[#77766d]">
                    <span className="font-serif italic">Bespoke Curation</span>
                    <Link
                      href="/categories"
                      onClick={() => setActiveDropdown(null)}
                      className="font-medium text-[#0b351e] hover:underline flex items-center gap-1"
                    >
                      View All Categories <ArrowRight className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Right: Get a Quote Button */}
        <div className="hidden sm:flex items-center">
          <Button
            variant="primary"
            size="lg"
            className="text-xs md:text-sm font-semibold px-6 py-2.5 whitespace-nowrap shadow-sm cursor-pointer"
            icon={<ArrowRight className="w-4 h-4" />}
            onClick={onQuoteClick}
          >
            Get a Quote
          </Button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 text-[#17251b]"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-[#17251b] hover:text-[#0b351e]"
            aria-label="Open mobile navigation"
          >
            <Menu className="w-7 h-7" />
          </button>
        </div>
      </Container>

      {/* Mobile Menu Drawer */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        links={navigationLinks}
        onQuoteClick={onQuoteClick}
      />
    </header>
  );
}
