"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Quote } from "lucide-react";
import Container from "@/components/common/Container";
import { testimonials } from "@/data/testimonials";
import { miscService } from "@/services/miscService";

export default function TrustedBrands() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [brandStartIndex, setBrandStartIndex] = useState(0);
  const [liveBrands, setLiveBrands] = useState([]);
  const [liveTestimonials, setLiveTestimonials] = useState([]);
  const isHovered = useRef(false);

  useEffect(() => {
    miscService
      .getBrands()
      .then((data) => {
        if (Array.isArray(data)) {
          setLiveBrands(data.filter((b) => b.status !== "Inactive"));
        }
      })
      .catch(() => {});

    miscService
      .getTestimonials()
      .then((data) => {
        if (Array.isArray(data)) {
          setLiveTestimonials(data.filter((t) => t.status !== "Inactive"));
        }
      })
      .catch(() => {});
  }, []);

  // Auto-cycle through logos (showing 3 at a time) and reviews every 3.2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      if (isHovered.current) return;
      if (liveTestimonials.length > 0) {
        setActiveTestimonial((prev) => (prev + 1) % liveTestimonials.length);
      }
      if (liveBrands.length > 0) {
        setBrandStartIndex((prev) => (prev + 1) % liveBrands.length);
      }
    }, 3200);

    return () => clearInterval(timer);
  }, [liveBrands.length, liveTestimonials.length]);

  const current = liveTestimonials[activeTestimonial] || liveTestimonials[0];

  return (
    <section
      className="w-full bg-[#0b351e] text-[#faf6ee] py-14 lg:py-18 border-y border-[#145a32] overflow-hidden"
      onMouseEnter={() => {
        isHovered.current = true;
      }}
      onMouseLeave={() => {
        isHovered.current = false;
      }}
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Heading & Intro - Explicit white/cream color to never disappear on dark green */}
          <div className="lg:col-span-4 pr-0 lg:pr-4 flex flex-col justify-center items-center text-center lg:items-start lg:text-left">
            <h3 className="text-3xl sm:text-4xl lg:text-[2.65rem] !text-[#faf6ee] leading-[1.15] tracking-tight font-serif font-semibold">
              Trusted by <span className="hidden lg:inline"><br /></span>Leading Brands
            </h3>
            <p className="mt-3 text-xs sm:text-sm text-white/80 max-w-sm font-sans leading-relaxed font-normal">
              Building stronger relationships with meaningful gifts.
            </p>
          </div>

          {/* Middle: Exactly 3 Logos in a clean horizontal row that smoothly auto-scroll / cycle */}
          <div className="lg:col-span-4 py-4 border-y lg:border-y-0 lg:border-x border-white/15 lg:px-8">
            <div className="grid grid-cols-3 gap-6 items-center justify-items-center transition-all duration-700">
              {liveBrands.length === 0 ? (
                <div className="col-span-3 text-xs text-white/60 text-center">No brands added yet</div>
              ) : (
                liveBrands.slice(brandStartIndex, brandStartIndex + 3).map((brand) => (
                  <div
                    key={brand._id || brand.id || brand.name}
                    className="text-white/85 hover:text-white transition-all duration-500 flex items-center justify-center h-10 w-full"
                  >
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name || brand.logoText || "Brand"}
                        className="h-7 sm:h-8 w-auto max-w-[105px] object-contain"
                      />
                    ) : (
                      <span className="text-sm sm:text-base font-serif font-bold tracking-wide">
                        {brand.logoText || brand.name}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Review Card with Auto-Scrolling Reviews */}
          <div className="lg:col-span-4 pl-0 lg:pl-2">
            {liveTestimonials.length === 0 ? (
              <div className="bg-[#145a32]/45 border border-white/20 rounded-2xl p-5 sm:p-6 backdrop-blur-md shadow-md flex items-center justify-center min-h-[175px] text-xs text-white/60">
                No reviews added yet
              </div>
            ) : (
            <div className="bg-[#145a32]/45 border border-white/20 rounded-2xl p-5 sm:p-6 backdrop-blur-md relative shadow-md flex flex-col justify-between transition-all duration-500 min-h-[175px]">
              {/* Quote icon & text */}
              <div>
                <Quote className="w-5 h-5 text-[#c5b99f]/70 mb-2" />
                <p className="text-xs sm:text-sm text-white/95 leading-relaxed italic font-sans min-h-[42px]">
                  &ldquo;{current?.quote || current?.content || current?.message || current?.review || current?.text || ""}&rdquo;
                </p>
              </div>

              {/* Reviewer details & dots */}
              <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/40 bg-[#faf6ee] shrink-0">
                    {current?.avatar && (
                      <Image
                        src={current.avatar}
                        alt={current?.author || "Reviewer"}
                        title={current?.author || "Reviewer"}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <h5 className="text-xs sm:text-sm font-semibold text-white leading-tight">
                      {current?.author || ""}
                    </h5>
                    <p className="text-[11px] text-white/60 mt-0.5">
                      {current?.company || ""}
                    </p>
                  </div>
                </div>

                {/* Auto-scroll pagination dots */}
                <div className="flex items-center gap-1.5">
                  {testimonials.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveTestimonial(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        activeTestimonial === idx
                          ? "w-4 bg-[#c5b99f]"
                          : "w-1.5 bg-white/30 hover:bg-white/60"
                      }`}
                      aria-label={`Go to testimonial ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
