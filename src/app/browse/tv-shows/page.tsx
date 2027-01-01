"use client";

import React, { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { HeroBillboard } from "@/components/HeroBillboard";
import { CarouselRow } from "@/components/CarouselRow";
import { TitleCard } from "@/components/TitleCard";
import { Footer } from "@/components/Footer";
import { ALL_GENRES, STORY_CATALOG } from "@/data/catalog";
import { useAudio } from "@/components/AudioProvider";

export default function TvShowsPage() {
  const { play } = useAudio();
  const [genre, setGenre] = useState("All");
  const [view, setView] = useState<"rows" | "grid">("rows");

  const shows = useMemo(
    () =>
      STORY_CATALOG.filter(
        (item) =>
          item.kind === "series" &&
          (genre === "All" || item.genres.includes(genre))
      ),
    [genre]
  );

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <div className="fixed top-[68px] left-0 right-0 z-30 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 py-4 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-5">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight drop-shadow">
              TV Shows &amp; Chapters
            </h1>
            <select
              aria-label="Filter shows by genre"
              value={genre}
              onChange={(e) => {
                setGenre(e.target.value);
                play("click");
              }}
              className="bg-black/80 border border-white/60 text-white text-sm font-semibold px-3 py-1.5 rounded-sm focus:outline-none"
            >
              <option value="All">Genres</option>
              {ALL_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center border border-white/40 rounded-sm overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setView("rows");
                play("click");
              }}
              className={`p-2 ${view === "rows" ? "bg-white/20 text-white" : "bg-black/60 text-[#b3b3b3]"}`}
              aria-label="Row view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setView("grid");
                play("click");
              }}
              className={`p-2 ${view === "grid" ? "bg-white/20 text-white" : "bg-black/60 text-[#b3b3b3]"}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {view === "rows" ? (
        <>
          <HeroBillboard items={shows.slice(0, 3)} compact />
          <main className="relative z-10 -mt-10 pb-12 space-y-2">
            <CarouselRow title="Multi-Episode Story Series" items={shows} />
            <CarouselRow
              title="Binge-Worthy Chapters"
              items={STORY_CATALOG.filter((i) => i.episodes.length >= 2)}
              ranked
            />
          </main>
        </>
      ) : (
        <main className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pt-40 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {shows.map((item) => (
              <TitleCard key={item.id} item={item} />
            ))}
          </div>
        </main>
      )}

      <Footer variant="browse" />
    </div>
  );
}
