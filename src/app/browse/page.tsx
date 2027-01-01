"use client";

import React, { useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroBillboard } from "@/components/HeroBillboard";
import { CarouselRow } from "@/components/CarouselRow";
import { Footer } from "@/components/Footer";
import {
  CONTENT_ROWS,
  HERO_FEATURED_IDS,
  MOOD_FILTERS,
  STORY_CATALOG,
  STORY_HIGHLIGHTS,
  getStoryById,
} from "@/data/catalog";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";

export default function BrowseHomePage() {
  const { activeProfile, openDetailsModal } = useApp();
  const { play } = useAudio();
  const [selectedMood, setSelectedMood] = useState("all");

  const featuredItems = useMemo(
    () =>
      HERO_FEATURED_IDS.map((id) => getStoryById(id)).filter(
        Boolean
      ) as typeof STORY_CATALOG,
    []
  );

  const continueWatchingItems = useMemo(() => {
    const ids = Object.keys(activeProfile.watchProgress || {});
    return ids
      .map((id) => getStoryById(id))
      .filter(Boolean) as typeof STORY_CATALOG;
  }, [activeProfile.watchProgress]);

  const myListItems = useMemo(() => {
    return activeProfile.myList
      .map((id) => getStoryById(id))
      .filter(Boolean) as typeof STORY_CATALOG;
  }, [activeProfile.myList]);

  const filteredCatalog = useMemo(() => {
    if (selectedMood === "all") return null;
    return STORY_CATALOG.filter(
      (item) =>
        item.genres.includes(selectedMood) || item.moods.includes(selectedMood)
    );
  }, [selectedMood]);

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <HeroBillboard items={featuredItems} />

      <main className="relative z-10 -mt-10 sm:-mt-14 pb-12 space-y-2">
        {/* Hugsy-inspired Story Highlights Circles */}
        <section className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pb-3">
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-2">
            {STORY_HIGHLIGHTS.map((hl) => {
              const target = getStoryById(hl.targetId);
              return (
                <button
                  key={hl.id}
                  type="button"
                  onMouseEnter={() => play("hover")}
                  onClick={() => target && openDetailsModal(target)}
                  className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
                >
                  <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#E50914] via-[#ec4899] to-[#f59e0b] group-hover:scale-105 transition-transform">
                    <div className="w-[60px] h-[60px] sm:w-[68px] sm:h-[68px] rounded-full overflow-hidden border-2 border-[#141414] bg-[#222]">
                      <img
                        src={hl.cover}
                        alt={hl.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <span className="text-[11px] sm:text-xs text-[#d4d4d4] group-hover:text-white whitespace-nowrap">
                    {hl.emoji} {hl.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Explore Mood Filter Pills (from Hugsy Cinema reference) */}
        <section className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {MOOD_FILTERS.map((mood) => {
              const active = selectedMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => {
                    play("click");
                    setSelectedMood(mood.id);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-all ${
                    active
                      ? "bg-white text-black border-white shadow"
                      : "bg-[#222]/90 text-[#e5e5e5] border-white/10 hover:border-white/35 hover:bg-[#2e2e2e]"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: mood.color }}
                  />
                  {mood.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Filtered View when Mood Selected */}
        {filteredCatalog ? (
          <CarouselRow
            title={`Filtered: ${selectedMood} (${filteredCatalog.length})`}
            items={filteredCatalog}
            exploreHref={`/browse/genre/${encodeURIComponent(selectedMood.toLowerCase())}`}
          />
        ) : (
          <>
            {continueWatchingItems.length > 0 && (
              <CarouselRow
                title={`Continue Watching for ${activeProfile.name}`}
                items={continueWatchingItems}
                showProgress
              />
            )}

            {myListItems.length > 0 && (
              <CarouselRow
                title="My List"
                items={myListItems}
                exploreHref="/my-list"
              />
            )}

            {CONTENT_ROWS.map((row) => {
              const items = row.itemIds
                .map((id) => getStoryById(id))
                .filter(Boolean) as typeof STORY_CATALOG;
              return (
                <CarouselRow
                  key={row.id}
                  title={row.title}
                  items={items}
                  ranked={row.ranked}
                  exploreHref={`/browse/genre/${row.slug}`}
                />
              );
            })}
          </>
        )}
      </main>

      <Footer variant="browse" />
    </div>
  );
}
