"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, Wine, Shirt, Star } from "lucide-react";
import Container from "@/components/common/Container";
import { categories } from "@/data/categories";

const iconMap = {
  Gift,
  Wine,
  Shirt,
  Star,
};

export default function CategoriesSection() {
  return (
    <section id="categories" className="w-full bg-[#faf6ee] py-16 lg:py-20">
      <Container>
        {/* Section Header exactly matching the reference */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          {/* Eyebrow with flanking lines */}
          <div className="flex items-center justify-center gap-3 mb-2.5">
            <div className="h-[1px] w-12 bg-[#0b351e]/40" />
            <span className="text-[11px] md:text-xs font-semibold tracking-[0.25em] uppercase text-[#0b351e] font-sans">
              Explore Our Collection
            </span>
            <div className="h-[1px] w-12 bg-[#0b351e]/40" />
          </div>

          {/* Heading with unified font */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl text-[#0b351e] mb-3">
            Our Gifting Categories
          </h2>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-[#77766d] font-sans font-normal">
            Thoughtful gifts for every occasion, beautifully curated.
          </p>

          {/* Small gift emblem centered with flanking lines */}
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="h-[1px] w-16 bg-[#0b351e]/25" />
            <div className="w-8 h-8 rounded-lg bg-white border border-[#e4ddcf] shadow-xs flex items-center justify-center text-[#0b351e]">
              <Gift className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="h-[1px] w-16 bg-[#0b351e]/25" />
          </div>
        </div>

        {/* 4 Cards Grid - Exactly top 4 categories */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.slice(0, 4).map((cat) => {
            const IconComponent = iconMap[cat.icon] || Gift;
            return (
              <Link
                key={cat.id}
                href={cat.href}
                className="group flex flex-col bg-white rounded-3xl border border-[#ece4d6] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1.5"
              >
                {/* Image Container with rounded top corners */}
                <div className="relative aspect-[16/11] w-full bg-[#f4eee4] overflow-hidden">
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    title={cat.title}
                    fill
                    className="object-cover group-hover:scale-106 transition-transform duration-500"
                  />
                </div>

                {/* Card Content Row */}
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3 bg-white">
                  <div className="flex items-start gap-3">
                    {/* Minimal Rounded Icon Frame */}
                    <div className="w-9 h-9 rounded-xl bg-[#faf6ee] border border-[#e4ddcf] flex items-center justify-center shrink-0 text-[#0b351e] group-hover:bg-[#0b351e] group-hover:text-white transition-colors duration-200">
                      <IconComponent className="w-4 h-4 stroke-[1.75]" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg text-[#0b351e] group-hover:text-[#145a32] transition-colors leading-tight">
                        {cat.title}
                      </h3>
                      <p className="text-[11px] text-[#77766d] mt-1 line-clamp-1 font-sans font-normal">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Dark Green Circle Arrow Button */}
                  <div className="w-8 h-8 rounded-full bg-[#0b351e] text-white flex items-center justify-center shrink-0 group-hover:bg-[#145a32] transition-all transform group-hover:translate-x-1 shadow-xs">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            );
          })}
          {categories.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-[#77766d] bg-white/60 rounded-2xl border border-[#e4ddcf]">
              No categories found
            </div>
          )}
        </div>

        {/* Bottom CTA Button: Explore All Categories */}
        <div className="mt-12 flex items-center justify-center relative">
          <div className="absolute inset-x-0 h-[1px] bg-[#0b351e]/15 hidden md:block" />
          <Link
            href="/categories"
            className="relative z-10 inline-flex items-center gap-2 bg-[#0b351e] text-white px-7 py-3 rounded-full text-xs sm:text-sm font-semibold hover:bg-[#145a32] shadow-md hover:shadow-lg transition-all active:scale-[0.98] font-sans"
          >
            <span>Explore All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
