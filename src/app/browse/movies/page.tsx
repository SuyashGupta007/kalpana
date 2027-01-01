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

export default function MoviesPage() {
  const { play } = useAudio();
  const [genre, setGenre] = useState("All");
  const [view, setView] = useState<"rows" | "grid">("rows");

  const movies = useMemo(
    () =>
      STORY_CATALOG.filter(
        (item) =>
          (item.kind === "movie" || item.kind === "collection") &&
          (genre === "All" || item.genres.includes(genre))
      ),
    [genre]
  );

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      {/* Sub-header matching Netflix Movies bar */}
      <div className="fixed top-[68px] left-0 right-0 z-30 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 py-4 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-5">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight drop-shadow">
              Movies
            </h1>
            <select
              aria-label="Filter movies by genre"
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
              aria-label="Row view"
              className={`p-2 ${view === "rows" ? "bg-white/20 text-white" : "bg-black/60 text-[#b3b3b3]"}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setView("grid");
                play("click");
              }}
              aria-label="Grid view"
              className={`p-2 ${view === "grid" ? "bg-white/20 text-white" : "bg-black/60 text-[#b3b3b3]"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {view === "rows" ? (
        <>
          <HeroBillboard items={movies.slice(0, 3)} compact />
          <main className="relative z-10 -mt-10 pb-12 space-y-2">
            <CarouselRow title="Featured Films & Cuts" items={movies} />
            <CarouselRow
              title="Cinema Posters"
              items={STORY_CATALOG.filter((i) => i.kind !== "series")}
              variant="poster"
            />
            <CarouselRow
              title="Late Night & Monochrome"
              items={STORY_CATALOG.filter(
                (i) => i.genres.includes("Late Night") || i.genres.includes("Monochrome")
              )}
            />
          </main>
        </>
      ) : (
        <main className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pt-40 pb-16">
          <p className="text-sm text-[#b3b3b3] mb-6">
            Showing {movies.length} movies {genre !== "All" ? `in ${genre}` : ""}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {movies.map((item) => (
              <TitleCard key={item.id} item={item} />
            ))}
          </div>
        </main>
      )}

      <Footer variant="browse" />
    </div>
  );
}
