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
                <div
                  className={`absolute top-full left-1/2 -translate-x-1/2 bg-white border border-[#e4ddcf] rounded-2xl shadow-2xl p-3 pt-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200 ${
                    link.dropdownItems.length > 5 ? "w-[560px]" : "w-80"
                  }`}
                >
                  <div
                    className={
                      link.dropdownItems.length > 5
                        ? "grid grid-cols-2 gap-x-4 gap-y-1"
                        : "space-y-1"
                    }
                  >
                    {link.dropdownItems.map((item) => {
                      const IconComponent = iconMap[item.icon] || Gift;
                      return (
                        <div key={item.name} className="rounded-xl hover:bg-[#faf6ee] transition-all duration-150 px-3 py-2.5">
                          <Link
                            href={item.href}
                            onClick={() => setActiveDropdown(null)}
                            className="group/item flex items-center gap-3"
                          >
                            <div className="w-8 h-8 rounded-xl bg-[#f0eadf] group-hover/item:bg-[#0b351e] flex items-center justify-center shrink-0 transition-colors">
                              <IconComponent className="w-4 h-4 text-[#0b351e] group-hover/item:text-white transition-colors" />
                            </div>
                            <div className="grow min-w-0">
                              <div className="text-xs font-semibold text-[#17251b] group-hover/item:text-[#0b351e] transition-colors flex items-center justify-between">
                                <span className="truncate">{item.name}</span>
                                <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all text-[#0b351e] shrink-0" />
                              </div>
                              {item.desc && (
                                <p className="text-[10.5px] text-[#77766d] group-hover/item:text-[#77766d]/90 mt-0.5 font-normal truncate">
                                  {item.desc}
                                </p>
                              )}
                            </div>
                          </Link>
                          {item.subcategories && item.subcategories.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2 pl-11">
                              {item.subcategories.map((sub) => {
                                const subSlug = sub.slug || sub.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
                                return (
                                  <Link
                                    key={subSlug}
                                    href={`/products/${item.slug || encodeURIComponent(item.name)}/${subSlug}`}
                                    onClick={() => setActiveDropdown(null)}
                                    className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#f0eadf] text-[#0b351e] hover:bg-[#0b351e] hover:text-white transition-colors"
                                  >
                                    {sub.name}
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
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
