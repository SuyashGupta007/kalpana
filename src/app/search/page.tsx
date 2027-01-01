"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search as SearchIcon, X, Clock, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TitleCard } from "@/components/TitleCard";
import { Footer } from "@/components/Footer";
import { ALL_GENRES, STORY_CATALOG } from "@/data/catalog";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";

function SearchContent() {
  const params = useSearchParams();
  const { activeProfile, addSearchHistory } = useApp();
  const { play } = useAudio();
  const [query, setQuery] = useState(params.get("q") || "");

  useEffect(() => {
    const q = params.get("q");
    if (q) setQuery(q);
  }, [params]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STORY_CATALOG;
    return STORY_CATALOG.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q)) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        item.language.toLowerCase().includes(q) ||
        item.episodes.some((ep) => ep.title.toLowerCase().includes(q))
    );
  }, [query]);

  const applyChip = (text: string) => {
    play("click");
    setQuery(text);
    addSearchHistory(text);
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pt-28 pb-16 space-y-8">
        {/* Main Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) addSearchHistory(query.trim());
            play("nav");
          }}
          className="relative max-w-3xl"
        >
          <SearchIcon className="w-6 h-6 text-[#b3b3b3] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, moods, songs, Chandigarh, Diwali, memes..."
            autoFocus
            className="w-full h-14 pl-14 pr-12 rounded-md bg-[#222] border border-white/25 focus:border-white text-white text-base sm:text-lg placeholder:text-[#808080] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                play("click");
              }}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b3b3b3] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </form>

        {/* Recent Searches & Explore Tags */}
        <div className="space-y-4">
          {activeProfile.recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#808080] mr-1">
                <Clock className="w-3.5 h-3.5" />
                Recent:
              </span>
              {activeProfile.recentSearches.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => applyChip(s)}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#808080] mr-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Explore:
            </span>
            {ALL_GENRES.slice(0, 8).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => applyChip(tag)}
                className="px-3 py-1 rounded-full border border-white/20 hover:border-white text-xs text-[#d4d4d4] hover:text-white transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Results Grid */}
        <div>
          <p className="text-sm text-[#b3b3b3] mb-6">
            {query.trim()
              ? `${results.length} ${results.length === 1 ? "result" : "results"} for "${query}"`
              : "All Stories in Kalpana's Archive"}
          </p>

          {results.length === 0 ? (
            <div className="py-20 text-center space-y-3 bg-[#181818] rounded-xl border border-white/10">
              <p className="text-xl font-semibold">
                Your search for &ldquo;{query}&rdquo; did not have any matches.
              </p>
              <p className="text-sm text-[#b3b3b3]">
                Try searching for &ldquo;Glam&rdquo;, &ldquo;Chail&rdquo;, &ldquo;Diwali&rdquo;, &ldquo;Punjabi&rdquo;, or &ldquo;Winter&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {results.map((item) => (
                <TitleCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer variant="browse" />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141414] flex items-center justify-center">
          <div className="w-10 h-10 nf-spinner" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
