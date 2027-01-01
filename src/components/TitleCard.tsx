"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, ThumbsUp, ChevronDown } from "lucide-react";
import type { StoryItem } from "@/types/kalpanaflix";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";

interface TitleCardProps {
  item: StoryItem;
  rank?: number;
  variant?: "landscape" | "poster";
  progressPct?: number;
}

export function TitleCard({
  item,
  rank,
  variant = "landscape",
  progressPct,
}: TitleCardProps) {
  const { activeProfile, toggleMyList, toggleLike, openDetailsModal } = useApp();
  const { play } = useAudio();
  const [hovered, setHovered] = useState(false);

  const inList = activeProfile.myList.includes(item.id);
  const liked = activeProfile.likes.includes(item.id);

  // Ranked Top 10 Card (Netflix style)
  if (typeof rank === "number") {
    return (
      <div
        className="relative shrink-0 w-[220px] sm:w-[250px] h-[196px] flex items-end group cursor-pointer snap-start"
        onMouseEnter={() => {
          setHovered(true);
          play("hover");
        }}
        onMouseLeave={() => setHovered(false)}
        onClick={() => openDetailsModal(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDetailsModal(item);
          }
        }}
        aria-label={`Rank ${rank}: ${item.title}`}
      >
        <span
          className={`nf-rank-number-row text-[150px] sm:text-[175px] tracking-tighter -mr-6 z-0 transition-transform duration-300 ${
            hovered ? "scale-105" : ""
          }`}
        >
          {rank}
        </span>
        <div className="relative z-10 w-[132px] sm:w-[144px] h-[190px] rounded overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-1 border border-white/10">
          <img
            src={item.poster}
            alt={item.title}
            className="w-full h-full object-cover object-top"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
          {item.isNew && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[10px] font-bold bg-[#E50914] text-white rounded-sm uppercase tracking-wide">
              New
            </span>
          )}
          <div className="absolute bottom-2 left-2 right-2">
            <p className="text-[11px] font-bold text-white leading-tight line-clamp-2 drop-shadow">
              {item.title}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Vertical Poster Card
  if (variant === "poster") {
    return (
      <div
        className="relative shrink-0 w-[160px] sm:w-[190px] aspect-[2/3] rounded-md overflow-hidden group cursor-pointer snap-start border border-white/10 transition-all duration-300 hover:scale-[1.06] hover:z-30 hover:shadow-[0_16px_40px_rgba(0,0,0,0.9)]"
        onMouseEnter={() => {
          setHovered(true);
          play("hover");
        }}
        onMouseLeave={() => setHovered(false)}
        onClick={() => openDetailsModal(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDetailsModal(item);
          }
        }}
      >
        <img
          src={item.poster}
          alt={item.title}
          className="w-full h-full object-cover object-top"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-sm font-bold text-white leading-tight line-clamp-2">
            {item.title}
          </p>
          <p className="text-[11px] text-[#46d369] font-semibold mt-0.5">
            {item.matchScore}% Match
          </p>
        </div>
      </div>
    );
  }

  // Standard Landscape Card with Netflix hover expansion
  return (
    <div
      className="relative shrink-0 w-[235px] sm:w-[270px] lg:w-[285px] snap-start"
      onMouseEnter={() => {
        setHovered(true);
        play("hover");
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className={`relative rounded-md overflow-hidden bg-[#181818] border border-white/10 transition-all duration-300 ease-out origin-center ${
          hovered
            ? "scale-[1.14] -translate-y-4 z-40 shadow-[0_18px_48px_rgba(0,0,0,0.95)] border-white/25"
            : "z-10"
        }`}
      >
        {/* Thumbnail */}
        <button
          type="button"
          onClick={() => openDetailsModal(item)}
          className="relative block w-full aspect-video overflow-hidden text-left"
          aria-label={`View details for ${item.title}`}
        >
          <img
            src={item.backdrop}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-black/10 to-transparent" />
          {/* Top badges */}
          <div className="absolute top-2 left-2 flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-[#E50914] text-[10px] font-black text-white shadow">
              K
            </span>
            {item.isNew && (
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-[#E50914] text-white rounded-sm uppercase tracking-wider">
                New
              </span>
            )}
            {item.comingSoon && (
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-black/80 text-white border border-white/20 rounded-sm uppercase tracking-wider">
                Coming Soon
              </span>
            )}
          </div>
          {/* Memory count pill (Hugsy inspiration) */}
          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-sm text-[10px] text-white/90 font-medium">
            {item.memoryCount} memories
          </span>
          {/* Subtle bottom title */}
          <div className="absolute bottom-2 left-2.5 right-2.5">
            <p className="text-[13px] font-bold text-white leading-tight truncate drop-shadow">
              {item.title}
            </p>
          </div>
        </button>

        {/* Continue watching progress bar */}
        {typeof progressPct === "number" && progressPct > 0 && (
          <div className="w-full h-[3px] bg-white/25">
            <div
              className="h-full bg-[#E50914]"
              style={{ width: `${Math.min(100, Math.max(4, progressPct))}%` }}
            />
          </div>
        )}

        {/* Netflix Hover Controls Drawer */}
        <div
          className={`px-3 overflow-hidden transition-all duration-200 ${
            hovered ? "max-h-36 py-2.5 opacity-100" : "max-h-0 py-0 opacity-0"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/watch/${item.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  play("play");
                }}
                aria-label={`Play ${item.title}`}
                className="w-7 h-7 rounded-full bg-white text-black hover:bg-white/85 flex items-center justify-center transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-black ml-0.5" />
              </Link>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMyList(item.id);
                }}
                aria-label={inList ? "Remove from My List" : "Add to My List"}
                className="w-7 h-7 rounded-full border border-white/50 hover:border-white bg-[#232323] text-white flex items-center justify-center transition-colors"
              >
                {inList ? (
                  <Check className="w-3.5 h-3.5 text-[#46d369]" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLike(item.id);
                }}
                aria-label={liked ? "Unlike" : "Love this story"}
                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
                  liked
                    ? "border-white bg-white text-black"
                    : "border-white/50 hover:border-white bg-[#232323] text-white"
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openDetailsModal(item);
              }}
              aria-label={`More info for ${item.title}`}
              className="w-7 h-7 rounded-full border border-white/50 hover:border-white bg-[#232323] text-white flex items-center justify-center transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] mb-1">
            <span className="text-[#46d369] font-bold">
              {item.matchScore}% Match
            </span>
            <span className="px-1 border border-white/35 text-white/90 rounded-[2px]">
              {item.maturityRating}
            </span>
            <span className="text-[#b3b3b3]">{item.durationLabel}</span>
            <span className="px-1 border border-white/35 text-white/80 rounded-[2px] text-[9px]">
              {item.quality}
            </span>
          </div>
          <p className="text-[10px] text-[#d4d4d4] truncate">
            {item.genres.slice(0, 3).join(" • ")}
          </p>
        </div>
      </div>
    </div>
  );
}
