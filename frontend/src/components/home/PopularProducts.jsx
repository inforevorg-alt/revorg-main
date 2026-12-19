"use client";

import { useState, useEffect, useRef } from "react";
import Container from "@/components/common/Container";
import ProductCard from "@/components/common/ProductCard";
import { products } from "@/data/products";

export default function PopularProducts({ onQuoteClick }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef(null);
  const isHoveredRef = useRef(false);

  // Auto-scroll through all 10 products
  useEffect(() => {
    const timer = setInterval(() => {
      if (isHoveredRef.current) return;
      setActiveIndex((prev) => (prev + 1) % products.length);
    }, 2800);

    return () => clearInterval(timer);
  }, []);

  // When activeIndex changes, smoothly scroll the container
  useEffect(() => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const firstCard = container.querySelector(".product-card-item");
      if (firstCard) {
        const cardWidth = firstCard.clientWidth + 16;
        container.scrollTo({
          left: activeIndex * cardWidth,
          behavior: "smooth",
        });
      }
    }
  }, [activeIndex]);

  return (
    <section id="popular-products" className="w-full bg-[#faf6ee] py-16 lg:py-20 overflow-hidden">
      <Container>
        {/* Section Header - Soft, elegant, lighter serif title matching screenshot */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-3 mb-2.5">
            <div className="h-[1px] w-8 bg-[#0b351e]/30" />
            <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-[#0b351e]/85 font-sans">
              REVORG
            </span>
            <div className="h-[1px] w-8 bg-[#0b351e]/30" />
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] text-[#0b351e] mb-2 font-normal leading-tight">
            Popular Products
          </h2>

          <p className="text-xs sm:text-sm text-[#77766d] font-sans font-normal">
            Handpicked favourites for your brand.
          </p>
        </div>

        {/* 10 Products Horizontal Carousel Scroll Container */}
        <div
          className="relative"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
        >
          <div
            ref={scrollRef}
            className="flex items-stretch gap-4 overflow-x-auto scrollbar-none py-2 px-1 scroll-smooth"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {products.length === 0 ? (
              <div className="w-full py-12 text-center text-sm text-[#77766d] bg-white/60 rounded-2xl border border-[#e4ddcf]">
                No products found
              </div>
            ) : (
              products.map((product) => (
                <div
                  key={product.id}
                  className="product-card-item shrink-0 w-[180px] sm:w-[210px] md:w-[230px]"
                >
                  <ProductCard product={product} onQuoteClick={onQuoteClick} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bottom Pagination Dots for 10 products */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-8">
          {products.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeIndex === idx
                  ? "w-6 sm:w-7 bg-[#0b351e]"
                  : "w-2 bg-[#0b351e]/25 hover:bg-[#0b351e]/50"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
