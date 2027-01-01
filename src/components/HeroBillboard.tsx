"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Info, Volume2, VolumeX, RotateCcw } from "lucide-react";
import type { StoryItem } from "@/types/kalpanaflix";
import { useAudio } from "@/components/AudioProvider";
import { useApp } from "@/components/AppProvider";

interface HeroBillboardProps {
  items: StoryItem[];
  compact?: boolean;
}

export function HeroBillboard({ items, compact = false }: HeroBillboardProps) {
  const { play, prefs, toggleMute } = useAudio();
  const { openDetailsModal } = useApp();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  const item = items[index] ?? items[0];
  if (!item) return null;

  return (
    <section
      className={`relative w-full ${
        compact
          ? "min-h-[480px] sm:min-h-[540px]"
          : "min-h-[580px] sm:min-h-[680px] lg:min-h-[760px]"
      } flex items-end overflow-hidden bg-black`}
    >
      {/* Animated Full-bleed Background */}
      <div
        key={item.id}
        className="absolute inset-0 overflow-hidden transition-opacity duration-700"
      >
        <img
          src={item.backdrop}
          alt={item.title}
          className="w-full h-full object-cover animate-ken-burns"
        />
        {/* Left dark cinema gradient for crisp white copy */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.68) 38%, rgba(0,0,0,0.18) 72%, rgba(0,0,0,0.08) 100%)",
          }}
        />
        {/* Bottom vignette blending seamlessly into #141414 browse canvas */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.05) 35%, rgba(20,20,20,0.55) 78%, #141414 100%)",
          }}
        />
      </div>

      {/* Left Foreground Content */}
      <div className="relative z-10 w-full max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pb-20 sm:pb-24 lg:pb-28 pt-28 flex items-end justify-between gap-6">
        <div className="max-w-[640px]">
          {/* Original badge */}
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-sm bg-[#E50914] text-xs font-black text-white shadow">
              K
            </span>
            <span className="text-xs uppercase tracking-[0.26em] text-white/85 font-semibold">
              {item.kind === "movie" ? "KALPANAFLIX FILM" : "KALPANAFLIX ORIGINAL"}
            </span>
          </div>

          <h1 className="text-[36px] sm:text-[52px] lg:text-[64px] font-black tracking-tight leading-[1.03] text-white mb-4 drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
            {item.title}
          </h1>

          {/* Hugsy-inspired metadata strip */}
          <div className="flex flex-wrap items-center gap-2.5 text-sm mb-3">
            <span className="text-[#46d369] font-bold">
              {item.matchScore}% Match
            </span>
            <span className="text-white/85">{item.year}</span>
            <span className="px-1.5 py-0.5 border border-white/40 text-xs rounded-[2px]">
              {item.maturityRating}
            </span>
            <span className="text-white/85">{item.durationLabel}</span>
            <span className="px-1.5 py-0.5 border border-white/40 text-[11px] rounded-[2px]">
              {item.quality}
            </span>
          </div>

          {/* Top 10 Badge */}
          {item.top10Rank && (
            <div className="flex items-center gap-2.5 mb-3.5">
              <span className="inline-flex flex-col items-center justify-center w-7 h-7 rounded-sm bg-[#E50914] text-[9px] font-black leading-none text-white shadow">
                <span>TOP</span>
                <span className="text-[11px]">10</span>
              </span>
              <span className="text-[15px] sm:text-[17px] font-bold text-white drop-shadow">
                #{item.top10Rank} in Stories Today
              </span>
            </div>
          )}

          <p className="text-[15px] sm:text-[17px] text-white/90 leading-relaxed mb-6 line-clamp-3 max-w-[540px] drop-shadow">
            {item.description}
          </p>

          {/* Action Buttons matching Netflix & Hugsy */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/watch/${item.id}`}
              onClick={() => play("play")}
              className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-white/80 text-black font-bold text-[16px] sm:text-[18px] px-7 sm:px-8 h-[46px] sm:h-[50px] rounded-md transition-colors shadow-lg"
            >
              <Play className="w-5 h-5 fill-black" />
              Play
            </Link>
            <button
              type="button"
              onClick={() => openDetailsModal(item)}
              className="inline-flex items-center justify-center gap-2.5 bg-[#6d6d6e]/70 hover:bg-[#6d6d6e]/50 backdrop-blur-sm text-white font-bold text-[16px] sm:text-[18px] px-6 sm:px-7 h-[46px] sm:h-[50px] rounded-md transition-colors border border-white/10"
            >
              <Info className="w-5 h-5" />
              More Info
            </button>
          </div>
        </div>

        {/* Right Controls: Mute/Replay + Maturity Rating Strip */}
        <div className="hidden sm:flex flex-col items-end gap-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                play("click");
                setIndex((prev) => (prev + 1) % items.length);
              }}
              aria-label="Next featured story"
              title="Next featured story"
              className="w-10 h-10 rounded-full border border-white/60 hover:border-white bg-black/35 backdrop-blur-sm flex items-center justify-center text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={prefs.muted ? "Unmute sound effects" : "Mute sound effects"}
              className="w-10 h-10 rounded-full border border-white/60 hover:border-white bg-black/35 backdrop-blur-sm flex items-center justify-center text-white transition-colors"
            >
              {prefs.muted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Hero slide indicator dots */}
            {items.length > 1 && (
              <div className="flex items-center gap-1.5">
                {items.map((slide, i) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      play("click");
                      setIndex(i);
                    }}
                    aria-label={`Show featured story ${slide.title}`}
                    className={`h-1 rounded-full transition-all ${
                      i === index ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            )}
            <div className="bg-[#333]/65 backdrop-blur-sm border-l-[3px] border-white/80 pl-3 pr-5 py-1.5 text-sm font-medium text-white">
              {item.maturityRating}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
