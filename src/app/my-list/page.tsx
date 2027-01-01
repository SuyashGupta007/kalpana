"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Play, Trash2, Compass } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TitleCard } from "@/components/TitleCard";
import { Footer } from "@/components/Footer";
import { STORY_CATALOG, getStoryById } from "@/data/catalog";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";

export default function MyListPage() {
  const { activeProfile, toggleMyList } = useApp();
  const { play } = useAudio();
  const [sort, setSort] = useState<"recent" | "az" | "year">("recent");

  const items = useMemo(() => {
    const mapped = activeProfile.myList
      .map((id) => getStoryById(id))
      .filter(Boolean) as typeof STORY_CATALOG;
    if (sort === "az") return [...mapped].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "year") return [...mapped].sort((a, b) => b.year - a.year);
    return mapped;
  }, [activeProfile.myList, sort]);

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pt-28 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">My List</h1>
            <p className="text-sm text-[#b3b3b3] mt-1">
              {items.length} saved {items.length === 1 ? "story" : "stories"} for {activeProfile.name}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <Link
                href={`/watch/${items[0].id}`}
                onClick={() => play("play")}
                className="inline-flex items-center gap-2 px-5 py-2 rounded bg-white text-black font-semibold text-sm hover:bg-white/85"
              >
                <Play className="w-4 h-4 fill-black" />
                Play First
              </Link>
            )}
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as typeof sort);
                play("click");
              }}
              className="bg-black border border-white/40 text-sm px-3 py-2 rounded-sm"
            >
              <option value="recent">Recently Added</option>
              <option value="az">Title A–Z</option>
              <option value="year">Year Released</option>
            </select>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="py-24 text-center bg-[#181818] border border-white/10 rounded-xl space-y-4">
            <Compass className="w-12 h-12 text-[#808080] mx-auto" />
            <h2 className="text-2xl font-bold">Your list is empty</h2>
            <p className="text-sm text-[#b3b3b3] max-w-md mx-auto">
              Tap the + icon on any story, movie, or chapter to save it here for quick replay anytime.
            </p>
            <Link
              href="/browse"
              onClick={() => play("nav")}
              className="inline-block px-7 py-2.5 rounded bg-[#E50914] hover:bg-[#c11119] font-semibold text-sm"
            >
              Browse Stories
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {items.map((item) => (
              <div key={item.id} className="space-y-2">
                <TitleCard item={item} />
                <button
                  type="button"
                  onClick={() => toggleMyList(item.id)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#999] hover:text-[#ff6b72] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove from My List
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer variant="browse" />
    </div>
  );
}
