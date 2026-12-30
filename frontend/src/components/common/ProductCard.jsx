"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Heart, Send } from "lucide-react";

export default function ProductCard({ product, onWishlistToggle, onQuoteClick }) {
  const [isLiked, setIsLiked] = useState(product.isFavorite || false);
  const images = Array.from(
    new Set([product.image, ...(Array.isArray(product.gallery) ? product.gallery : [])].filter(Boolean))
  );
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % images.length);
    }, 2500);
    return () => clearInterval(timer);
  }, [images.length]);

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = !isLiked;
    setIsLiked(nextState);
    if (onWishlistToggle) {
      onWishlistToggle(product.id, nextState);
    }
  };

  const handleQuote = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuoteClick) {
      onQuoteClick(product);
    }
  };

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-[#d6cbbe] shadow-[0_2px_12px_rgba(11,53,30,0.06)] hover:border-[#0b351e] hover:shadow-[0_12px_28px_rgba(11,53,30,0.14)] overflow-hidden transition-all duration-300 hover:-translate-y-1">
      {/* Top Image Box with Crisp Aspect Ratio */}
      <div className="relative aspect-[4/5] w-full bg-[#fbf9f4] flex items-center justify-center p-3 overflow-hidden">
        {/* Wishlist Heart Icon */}
        <button
          type="button"
          onClick={handleToggle}
          className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-white/80 backdrop-blur-xs flex items-center justify-center text-[#77766d] hover:text-[#0b351e] transition-colors cursor-pointer shadow-xs"
          aria-label={isLiked ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className={`w-3.5 h-3.5 transition-colors ${
              isLiked ? "fill-rose-600 text-rose-600" : "text-[#77766d]/70 hover:text-[#0b351e]"
            }`}
          />
        </button>

        <div className="relative w-full h-full flex items-center justify-center">
          <Image
            src={images[activeIdx] || product.image}
            alt={product.name}
            title={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
            className="object-contain p-2 group-hover:scale-106 transition-all duration-500"
          />
          {images.length > 1 && (
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1">
              {images.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activeIdx ? "w-3 bg-[#0b351e]" : "w-1.5 bg-[#0b351e]/30"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Hover "Get Quote" Overlay Button */}
        <div className="absolute inset-x-3 bottom-3 z-20 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex justify-center">
          <button
            type="button"
            onClick={handleQuote}
            className="w-full py-2 px-3 rounded-xl bg-[#0b351e] hover:bg-[#145a32] text-white text-xs font-semibold shadow-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Get Quote</span>
            <Send className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Product Name & Product ID Code (Price removed as requested) */}
      <div className="py-3 px-2 text-center flex flex-col items-center justify-center border-t border-[#f0eadf] bg-white grow">
        <h3 className="text-xs font-serif font-medium text-[#17251b] group-hover:text-[#0b351e] transition-colors line-clamp-1">
          {product.name}
        </h3>
        <p className="mt-1 text-[11px] font-mono font-medium text-[#77766d] group-hover:text-[#0b351e] transition-colors tracking-wider">
          ITEM ID: <span className="font-semibold text-[#0b351e]">#{product.sku || product.code || (product._id ? product._id.slice(-6).toUpperCase() : `REV-${String(product.id).padStart(3, "0")}`)}</span>
        </p>
      </div>
    </div>
  );
}
