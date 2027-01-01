"use client";

import React, { useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { TitleCard } from "@/components/TitleCard";
import { Footer } from "@/components/Footer";
import { ALL_GENRES, STORY_CATALOG } from "@/data/catalog";
import { useAudio } from "@/components/AudioProvider";

export default function BrowseByLanguagePage() {
  const { play } = useAudio();
  const [language, setLanguage] = useState("All");
  const [genre, setGenre] = useState("All");
  const [sort, setSort] = useState<"suggested" | "year" | "az" | "za">("suggested");

  const filtered = useMemo(() => {
    return STORY_CATALOG.filter((item) => {
      if (language !== "All" && item.language !== language) return false;
      if (genre !== "All" && !item.genres.includes(genre)) return false;
      return true;
    }).sort((a, b) => {
      if (sort === "year") return b.year - a.year;
      if (sort === "az") return a.title.localeCompare(b.title);
      if (sort === "za") return b.title.localeCompare(a.title);
      return b.matchScore - a.matchScore;
    });
  }, [language, genre, sort]);

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pt-28 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-5 mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold">
            Browse by Language &amp; Mood
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-[#b3b3b3]">Select Your Preferences</span>
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                play("click");
              }}
              className="bg-black border border-white/50 text-white px-3 py-1.5 rounded-sm"
            >
              <option value="All">All Languages</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Punjabi">Punjabi</option>
            </select>
            <select
              aria-label="Mood or Genre"
              value={genre}
              onChange={(e) => {
                setGenre(e.target.value);
                play("click");
              }}
              className="bg-black border border-white/50 text-white px-3 py-1.5 rounded-sm"
            >
              <option value="All">All Moods</option>
              {ALL_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as typeof sort);
                play("click");
              }}
              className="bg-black border border-white/50 text-white px-3 py-1.5 rounded-sm"
            >
              <option value="suggested">Suggestions For You</option>
              <option value="year">Year Released</option>
              <option value="az">A–Z</option>
              <option value="za">Z–A</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-24 text-center text-[#b3b3b3]">
            No stories match that filter yet. Try resetting your language or mood filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((item) => (
              <TitleCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>

      <Footer variant="browse" />
    </div>
  );
}
