"use client";

import { useState, useMemo, useEffect, useRef, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
  Layers,
  PackageCheck,
  Gift,
  Wine,
  Shirt,
  CalendarCheck,
  Star,
  ShieldCheck,
  Truck,
  Palette,
} from "lucide-react";
import TopBar from "@/components/layout/TopBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/common/Container";
import Button from "@/components/common/Button";
import QuoteModal from "@/components/common/QuoteModal";
import { products as defaultProducts } from "@/data/products";
import { categories as defaultCategories } from "@/data/categories";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const params = useParams();
  const initialCategoryParam = params?.category || searchParams.get("category");
  const initialSubcategoryParam = params?.subcategory || searchParams.get("subcategory");

  const [productsList, setProductsList] = useState(defaultProducts);
  const [categoriesList, setCategoriesList] = useState(defaultCategories);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedProductForQuote, setSelectedProductForQuote] = useState(null);

  // Category scroll container ref
  const categoryScrollRef = useRef(null);

  // Fetch live products and categories from MongoDB Atlas
  useEffect(() => {
    Promise.all([
      productService.getProducts().catch(() => []),
      categoryService.getCategories().catch(() => []),
    ]).then(([liveProducts, liveCategories]) => {
      if (Array.isArray(liveProducts) && liveProducts.length > 0) {
        setProductsList(liveProducts);
      }
      if (Array.isArray(liveCategories) && liveCategories.length > 0) {
        const formattedCats = [
          { id: "all", title: "All Gifts", slug: "all", image: "/images/categories/gift-boxes-hd.png" },
          ...liveCategories.map((c) => ({
            id: c.slug || c.name.toLowerCase().replace(/\s+/g, "-"),
            title: c.name,
            subtitle: c.description || "Curated enterprise collection",
            slug: c.slug || c.name.toLowerCase().replace(/\s+/g, "-"),
            image: c.image || "/images/categories/gift-boxes-hd.png",
            subcategories: c.subcategories || [],
          })),
        ];
        setCategoriesList(formattedCats);
      }
    });
  }, []);

  // Sync with URL query parameter if present
  useEffect(() => {
    if (initialCategoryParam) {
      const match = categoriesList.find(
        (c) =>
          c.title.toLowerCase() === initialCategoryParam.toLowerCase() ||
          c.id.toLowerCase() === initialCategoryParam.toLowerCase() ||
          c.slug?.toLowerCase() === initialCategoryParam.toLowerCase()
      );
      if (match) {
        setSelectedCategory(match.id);
      }
    }
  }, [initialCategoryParam, categoriesList]);

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    let list = productsList.filter((product) => {
      // Category match
      if (selectedCategory !== "all") {
        const catObj = categoriesList.find((c) => c.id === selectedCategory || c.slug === selectedCategory);
        if (catObj) {
          const prodCat = (product.category || "").trim().toLowerCase();
          const catTitle = (catObj.title || "").trim().toLowerCase();
          const catSlug = (catObj.slug || "").trim().toLowerCase();
          if (prodCat !== catTitle && prodCat !== catSlug) {
            return false;
          }
        }
      }
      // Subcategory match
      if (selectedSubcategory !== "all") {
        if ((product.subcategory || "").toLowerCase() !== selectedSubcategory.toLowerCase()) {
          return false;
        }
      }
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = product.name.toLowerCase().includes(q);
        const descMatch = product.description?.toLowerCase().includes(q);
        const catMatch = product.category?.toLowerCase().includes(q);
        if (!nameMatch && !descMatch && !catMatch) return false;
      }
      return true;
    });

    // Sorting
    if (sortBy === "price-low") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [selectedCategory, selectedSubcategory, searchQuery, sortBy, productsList, categoriesList]);

  const handleOpenQuote = (product = null) => {
    setSelectedProductForQuote(product);
    setQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#17251b] flex flex-col font-sans selection:bg-[#0b351e] selection:text-white">
      <TopBar />
      <Navbar onQuoteClick={() => handleOpenQuote()} />

      <main className="flex-1 pb-24">
        {/* HERO BANNER WITH INTEGRATED SEARCH & RECOMMEND (SORT) */}
        <section className="relative bg-[#092918] text-white py-14 md:py-20 overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#d6c9af_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
          <Container className="relative z-10 text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#14442a] text-[#ecd8b0] border border-[#d6c9af]/20 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Corporate Gifting Catalog
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#fbf9f4] mb-3">
              Bespoke Merchandise & Executive Gifts
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-[#cbd8ce] max-w-2xl mx-auto leading-relaxed mb-8">
              Explore custom merchandise, artisanal welcome boxes, and high-impact executive kits designed to reinforce your enterprise identity.
            </p>

            {/* INTEGRATED SEARCH & RECOMMENDED BAR INSIDE HERO */}
            <div className="max-w-2xl mx-auto bg-white/95 backdrop-blur-md p-2 rounded-2xl sm:rounded-full border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center gap-2 text-[#17251b]">
              {/* Search Field */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#77766d]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products by name or keyword..."
                  className="w-full pl-11 pr-4 py-2.5 bg-transparent rounded-full text-xs sm:text-sm focus:outline-hidden text-[#17251b] placeholder:text-[#8a8880]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#77766d] hover:text-[#0b351e]"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Sort / Recommended Dropdown inside Hero */}
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 border-t sm:border-t-0 sm:border-l border-[#e4ddcf] pt-2 sm:pt-0 sm:pl-3 pr-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0b351e] shrink-0 hidden sm:block" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full sm:w-auto bg-[#faf6ee] sm:bg-transparent border border-[#e4ddcf] sm:border-0 text-xs rounded-xl sm:rounded-none px-3 py-2 text-[#17251b] font-medium focus:outline-hidden cursor-pointer"
                >
                  <option value="popular">Recommended</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Quick Benefits Badges */}
            <div className="mt-8 flex flex-wrap justify-center items-center gap-3 text-xs text-[#cbd8ce]">
              <span className="flex items-center gap-1.5 bg-[#14442a]/60 px-3 py-1 rounded-full border border-white/10 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#ecd8b0]" /> 100% Quality Guaranteed
              </span>
              <span className="flex items-center gap-1.5 bg-[#14442a]/60 px-3 py-1 rounded-full border border-white/10 text-[11px]">
                <Palette className="w-3.5 h-3.5 text-[#ecd8b0]" /> Custom Laser Debossing
              </span>
              <span className="flex items-center gap-1.5 bg-[#14442a]/60 px-3 py-1 rounded-full border border-white/10 text-[11px]">
                <Truck className="w-3.5 h-3.5 text-[#ecd8b0]" /> Pan-India Doorstep Logistics
              </span>
            </div>
          </Container>
        </section>

        {/* COMPACT CATEGORY BOXES WITH IMAGE ON TOP & NAME BENEATH */}
        <section className="bg-white border-b border-[#e7e1d5] py-8">
          <Container>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#77766d]">
                Browse by Category
              </span>
              {selectedCategory !== "all" && (
                <button
                  onClick={() => setSelectedCategory("all")}
                  className="text-xs font-semibold text-[#0b351e] hover:underline cursor-pointer"
                >
                  View All Products
                </button>
              )}
            </div>

            {/* Horizontal Scrollable Row on Mobile, Grid on Larger Screens */}
            <div
              ref={categoryScrollRef}
              className="flex md:grid md:grid-cols-7 gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2 md:pb-0 scroll-smooth touch-pan-x select-none cursor-grab active:cursor-grabbing"
              style={{ WebkitOverflowScrolling: "touch", scrollbarWidth: "none" }}
              onMouseDown={(e) => {
                const el = categoryScrollRef.current;
                if (!el) return;
                el.isDown = true;
                el.startX = e.pageX - el.offsetLeft;
                el.scrollLeftStart = el.scrollLeft;
              }}
              onMouseLeave={() => {
                if (categoryScrollRef.current) categoryScrollRef.current.isDown = false;
              }}
              onMouseUp={() => {
                if (categoryScrollRef.current) categoryScrollRef.current.isDown = false;
              }}
              onMouseMove={(e) => {
                const el = categoryScrollRef.current;
                if (!el || !el.isDown) return;
                e.preventDefault();
                const x = e.pageX - el.offsetLeft;
                const walk = (x - el.startX) * 1.5;
                el.scrollLeft = el.scrollLeftStart - walk;
              }}
            >
              {categoriesList.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSelectedSubcategory("all");
                    }}
                    className={`shrink-0 px-4 py-2 rounded-full border text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? "bg-[#0b351e] text-white border-[#0b351e] shadow-sm"
                        : "bg-white text-[#474a44] border-[#e4ddcf] hover:border-[#0b351e]/50 hover:text-[#0b351e]"
                    }`}
                  >
                    {cat.title}
                  </button>
                );
              })}
            </div>

            {selectedCategory !== "all" && (() => {
              const activeCat = categoriesList.find((c) => c.id === selectedCategory);
              const subs = activeCat?.subcategories || [];
              if (subs.length === 0) return null;
              return (
                <div className="mt-3 pt-3 border-t border-[#e4ddcf]/70 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#77766d] mr-1">
                    Subcategories:
                  </span>
                  <button
                    onClick={() => setSelectedSubcategory("all")}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSubcategory === "all"
                        ? "bg-[#0b351e] text-white border-[#0b351e]"
                        : "bg-[#faf6ee] text-[#0b351e] border-[#e4ddcf] hover:border-[#0b351e]"
                    }`}
                  >
                    All
                  </button>
                  {subs.map((sub) => (
                    <button
                      key={sub.slug || sub.name}
                      onClick={() => setSelectedSubcategory(sub.name)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        selectedSubcategory === sub.name
                          ? "bg-[#0b351e] text-white border-[#0b351e]"
                          : "bg-[#faf6ee] text-[#0b351e] border-[#e4ddcf] hover:border-[#0b351e]"
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              );
            })()}
          </Container>
        </section>

        {/* PRODUCTS LISTING GRID */}
        <section className="pt-10">
          <Container>
            {/* Active Category Heading & Count */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-[#e7e1d5] gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif text-[#0b351e] font-medium">
                  {selectedCategory === "all"
                    ? "All Corporate Products"
                    : categoriesList.find((c) => c.id === selectedCategory || c.slug === selectedCategory)?.title || selectedCategory}
                  {selectedSubcategory !== "all" ? ` / ${selectedSubcategory}` : ""}
                </h2>
                <p className="text-xs sm:text-sm text-[#77766d] mt-0.5">
                  Showing <span className="font-semibold text-[#0b351e]">{filteredProducts.length}</span> items
                </p>
              </div>

              {selectedCategory !== "all" && (
                <button
                  onClick={() => setSelectedCategory("all")}
                  className="text-xs font-semibold text-[#0b351e] hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                >
                  Clear filter & view all
                </button>
              )}
            </div>

            {/* Products Listing Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product, idx) => (
                  <div
                    key={product._id || product.id || product.slug || `prod-${idx}`}
                    className="group bg-white rounded-2xl border border-[#e4ddcf] p-4 flex flex-col justify-between hover:shadow-xl hover:border-[#0b351e]/40 transition-all duration-300 relative overflow-hidden"
                  >
                    {/* Top Tag */}
                    {product.tag && (
                      <span className="absolute top-4 left-4 z-10 bg-[#0b351e] text-[#ecd8b0] text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-xs">
                        {product.tag}
                      </span>
                    )}

                    {/* Product Image Area */}
                    <div className="relative aspect-4/3 w-full bg-[#f4efe6] rounded-xl overflow-hidden mb-4 flex items-center justify-center">
                      <Image
                        src={product.image || "/images/products/insulated-bottle-hd.png"}
                        alt={product.name}
                        title={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        unoptimized={(product.image || "").startsWith("http")}
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-[#77766d] uppercase tracking-wider font-semibold mb-1">
                          <span>{product.category}</span>
                          <span>MOQ: {product.moq} pcs</span>
                        </div>
                        <h3 className="font-serif text-base sm:text-lg font-medium text-[#17251b] group-hover:text-[#0b351e] transition-colors line-clamp-1 mb-1.5">
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#60605a] leading-relaxed line-clamp-2 mb-4">
                          {product.description}
                        </p>
                      </div>

                      {/* Product ID & CTA (Price replaced with Item Code) */}
                      <div className="pt-3 border-t border-[#f0eae1] flex items-center justify-between gap-2 mt-auto">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#77766d] block font-medium">
                            Item Code
                          </span>
                          <span className="text-xs sm:text-sm font-mono font-bold text-[#0b351e]">
                            #{product.sku || product.code || (product._id ? product._id.slice(-6).toUpperCase() : `REV-${String(product.id || "").padStart(3, "0")}`)}
                          </span>
                        </div>

                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenQuote(product)}
                          className="!px-3.5 !py-1.5 text-xs font-semibold whitespace-nowrap !border-[#0b351e] !text-[#0b351e] hover:!bg-[#0b351e] hover:!text-white transition-colors"
                        >
                          Get Quote
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="bg-white rounded-3xl border border-[#e4ddcf] p-12 text-center max-w-lg mx-auto">
                <div className="w-16 h-16 bg-[#f4efe6] rounded-full flex items-center justify-center mx-auto mb-4 text-[#0b351e]">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl text-[#0b351e] mb-2 font-medium">No Products Found</h3>
                <p className="text-sm text-[#77766d] mb-6">
                  We couldn't find any gifting items matching your search criteria. Try selecting another category or clear your search query.
                </p>
                <Button
                  variant="primary"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                >
                  Reset Catalog Filters
                </Button>
              </div>
            )}
          </Container>
        </section>
      </main>

      <Footer />

      {/* Quote Modal */}
      <QuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        initialProduct={selectedProductForQuote?.name || ""}
      />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#faf8f5] flex items-center justify-center text-[#0b351e]">Loading REVORG Catalog...</div>}>
      <ProductsPageContent />
    </Suspense>
  );
}
