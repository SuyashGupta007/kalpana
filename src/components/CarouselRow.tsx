"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StoryItem } from "@/types/kalpanaflix";
import { TitleCard } from "@/components/TitleCard";
import { useAudio } from "@/components/AudioProvider";
import { useApp } from "@/components/AppProvider";

interface CarouselRowProps {
  title: string;
  items: StoryItem[];
  ranked?: boolean;
  exploreHref?: string;
  variant?: "landscape" | "poster";
  showProgress?: boolean;
}

export function CarouselRow({
  title,
  items,
  ranked = false,
  exploreHref,
  variant = "landscape",
  showProgress = false,
}: CarouselRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const { play } = useAudio();
  const { activeProfile } = useApp();

  if (!items.length) return null;

  const scrollBy = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    play("click");
    const delta = Math.max(el.clientWidth * 0.8, 320);
    el.scrollBy({
      left: dir === "right" ? delta : -delta,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative group/row py-4 sm:py-5 overflow-visible">
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 mb-2.5 flex items-baseline justify-between">
        <div className="flex items-baseline gap-3 group/title">
          <h2 className="text-[18px] sm:text-[21px] font-bold text-[#e5e5e5] tracking-tight">
            {title}
          </h2>
          {exploreHref && (
            <Link
              href={exploreHref}
              onClick={() => play("nav")}
              className="text-xs font-semibold text-[#54b9c5] opacity-0 group-hover/title:opacity-100 group-hover/row:opacity-100 transition-opacity flex items-center gap-0.5"
            >
              Explore All
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div className="relative">
        {/* Left Scroll Chevron */}
        <button
          type="button"
          onClick={() => scrollBy("left")}
          aria-label={`Scroll ${title} left`}
          className="hidden sm:flex items-center justify-center absolute left-0 top-0 bottom-0 w-12 z-30 bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover/row:opacity-100 transition-opacity rounded-r"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>

        {/* Scroll Track */}
        <div
          ref={scrollerRef}
          className="flex gap-2.5 sm:gap-3.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-4 sm:px-6 md:px-12 py-8 -my-8"
        >
          {items.map((item, idx) => {
            const prog = showProgress
              ? activeProfile.watchProgress?.[item.id]
              : undefined;
            const pct =
              prog && prog.duration > 0
                ? (prog.currentTime / prog.duration) * 100
                : undefined;
            return (
              <TitleCard
                key={item.id}
                item={item}
                rank={ranked ? idx + 1 : undefined}
                variant={variant}
                progressPct={pct}
              />
            );
          })}
        </div>

        {/* Right Scroll Chevron */}
        <button
          type="button"
          onClick={() => scrollBy("right")}
          aria-label={`Scroll ${title} right`}
          className="hidden sm:flex items-center justify-center absolute right-0 top-0 bottom-0 w-12 z-30 bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover/row:opacity-100 transition-opacity rounded-l"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </section>
  );
}
