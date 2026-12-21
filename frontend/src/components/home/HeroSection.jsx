"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Container from "@/components/common/Container";
import Button from "@/components/common/Button";

// Clean hero slide default content & fallback images
const defaultSlides = [
  {
    badge: "Corporate Gifting Solutions",
    titleLine1: "Gifts That Make",
    titleLine2: "Your Brand",
    titleHighlight: "Unforgettable.",
    description:
      "Thoughtfully curated corporate gifts, employee welcome kits and branded merchandise that bring people and brands closer.",
    image: "/images/hero/hero-banner-main.jpg",
  },
  {
    badge: "Curated Welcome Kits",
    titleLine1: "Welcome New Talent",
    titleLine2: "With Premium",
    titleHighlight: "Swag Kits.",
    description:
      "Elevate your employee onboarding experience with customized apparel, notebooks, tech accessories and stationery.",
    image: "/images/hero/hero-slide-2.jpg",
  },
  {
    badge: "Premium Combos & Tech",
    titleLine1: "Inspire & Reward",
    titleLine2: "With Signature",
    titleHighlight: "Executive Combos.",
    description:
      "Smart tech hampers, insulated drinkware, wireless chargers and leather accessories crafted for valued clients and partners.",
    image: "/images/hero/hero-slide-3.jpg",
  },
  {
    badge: "Festive & Celebration Hampers",
    titleLine1: "Celebrate Milestones",
    titleLine2: "With Handcrafted",
    titleHighlight: "Luxury Hampers.",
    description:
      "Memorable Diwali, New Year and annual celebration hampers packed with artisanal delicacies, dry fruits and keepsake gifts.",
    image: "/images/hero/hero-slide-4.jpg",
  },
];

export default function HeroSection({ data, onWatchVideo, onExplore }) {
  const [activeSlide, setActiveSlide] = useState(0);

  // Compute slides by taking custom data or falling back to defaults
  const customSlides = data?.slides && Array.isArray(data.slides) && data.slides.length > 0
    ? data.slides
    : [];

  const bgVideo = data?.videoUrl || "";

  const configuredSlides = [0, 1, 2, 3].map((idx) => {
    const custom = customSlides[idx] || {};
    const fallback = defaultSlides[idx] || defaultSlides[0];

    let slideImg = custom.image;
    if (!slideImg) {
      if (idx === 0) {
        slideImg = data?.bannerImage || fallback.image;
      } else {
        slideImg = data?.slideImages?.[idx - 1] || fallback.image;
      }
    }

    let badge = custom.badge;
    let titleLine1 = custom.titleLine1;
    let titleLine2 = custom.titleLine2;
    let titleHighlight = custom.titleHighlight;
    let description = custom.description;

    if (idx === 0) {
      badge = badge || data?.badge || fallback.badge;
      titleLine1 = titleLine1 || data?.titleLine1 || fallback.titleLine1;
      titleLine2 = titleLine2 || data?.titleLine2 || fallback.titleLine2;
      titleHighlight = titleHighlight || data?.titleHighlight || fallback.titleHighlight;
      description = description || data?.description || fallback.description;
    } else {
      badge = badge || fallback.badge;
      titleLine1 = titleLine1 || fallback.titleLine1;
      titleLine2 = titleLine2 || fallback.titleLine2;
      titleHighlight = titleHighlight || fallback.titleHighlight;
      description = description || fallback.description;
    }

    return {
      badge,
      titleLine1,
      titleLine2,
      titleHighlight,
      description,
      image: slideImg,
    };
  });

  // Auto-play background carousel transition every 2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % configuredSlides.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [configuredSlides.length]);

  const currentSlide = configuredSlides[activeSlide] || configuredSlides[0];

  const exploreBtnText = data?.exploreBtnText || "Explore Our Collection";
  const exploreBtnLink = data?.exploreBtnLink || "#categories";

  return (
    <div className="relative w-full h-[68vh] min-h-[480px] sm:h-[75vh] sm:min-h-[540px] md:h-[82vh] md:min-h-[580px] max-h-[850px] flex flex-col justify-end overflow-hidden bg-[#17251B]">
      {/* 1. Full-Bleed Background Image Slider (No Video) */}
      {configuredSlides.map((slide, index) => (
        <div
          key={`${slide.image}-${index}`}
          className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-in-out ${
            activeSlide === index ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
          }`}
          style={{ transitionProperty: "opacity, transform", transitionDuration: "1000ms" }}
        >
          <Image
            src={slide.image}
            alt={slide.badge || "REVORG Corporate Gifting"}
            title={slide.badge || "REVORG Corporate Gifting"}
            fill
            priority={index === 0}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "low"}
            sizes="100vw"
            quality={80}
            className="object-cover object-[75%_center] sm:object-center"
          />
        </div>
      ))}

      {/* Subtle Cinematic Overlays: Softened gradient for maximum image brightness & visibility */}
      <div className="absolute inset-0 z-1 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-72 z-1 bg-gradient-to-t from-[#103B25]/50 via-transparent to-transparent" />

      {/* 2. Hero Bottom Content Bar / Clean Minimal Deck - Adjusted lower with minimal shadow */}
      <div className="relative z-10 w-full pb-3 sm:pb-4 pt-4">
        <Container>
          <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-3xl p-4 sm:p-5 lg:p-6 shadow-md text-white">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
              {/* Left Column: H1 Title Strictly 2 Lines */}
              <div className="lg:col-span-7">
                <h1
                  key={`h1-${activeSlide}`}
                  className="text-2xl sm:text-3xl lg:text-[2.4rem] text-white font-serif font-bold leading-[1.18] tracking-tight"
                >
                  <span className="block truncate">
                    {currentSlide.titleLine1} {currentSlide.titleLine2}
                  </span>
                  <span className="block italic font-normal text-[#C5B99F] truncate">
                    {currentSlide.titleHighlight}
                  </span>
                </h1>
              </div>

              {/* Right Column: Description + Center-Aligned Button */}
              <div className="lg:col-span-5 flex flex-col justify-center items-center lg:items-center text-center">
                <p
                  key={`desc-${activeSlide}`}
                  className="text-xs sm:text-sm text-stone-200 leading-snug font-sans font-light mb-3.5 text-center max-w-md line-clamp-2"
                >
                  {currentSlide.description}
                </p>

                <div className="flex items-center justify-center w-full">
                  <Link
                    href={exploreBtnLink}
                    onClick={onExplore}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#103B25] hover:bg-[#1a5537] text-white text-xs sm:text-sm font-semibold tracking-wide border border-white/20 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <span>{exploreBtnText}</span>
                    <ArrowRight className="w-4 h-4 text-[#C5B99F]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
}
