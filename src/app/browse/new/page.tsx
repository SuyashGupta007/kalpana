"use client";

import React from "react";
import Link from "next/link";
import { Bell, Check, Play } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { CarouselRow } from "@/components/CarouselRow";
import { Footer } from "@/components/Footer";
import { STORY_CATALOG, getTop10Items } from "@/data/catalog";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";

export default function NewAndPopularPage() {
  const { activeProfile, toggleReminder, openDetailsModal } = useApp();
  const { play } = useAudio();

  const newArrivals = STORY_CATALOG.filter((i) => i.isNew);
  const comingSoon = STORY_CATALOG.filter((i) => i.comingSoon);
  const top10 = getTop10Items();

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="pt-28 pb-16 space-y-10">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            New &amp; Popular
          </h1>
          <p className="text-sm text-[#b3b3b3]">
            Latest uploads from @kalpana_0401_, Top 10 stories, and upcoming chapters.
          </p>
        </div>

        {/* Worth the Wait Spotlight */}
        {comingSoon.length > 0 && (
          <section className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12">
            <h2 className="text-xl font-bold mb-4">Coming Soon</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {comingSoon.map((item) => {
                const reminded = activeProfile.reminders.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-[#181818] border border-white/10 rounded-xl overflow-hidden flex flex-col sm:flex-row"
                  >
                    <img
                      src={item.backdrop}
                      alt={item.title}
                      className="w-full sm:w-64 aspect-video sm:aspect-auto object-cover"
                    />
                    <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                      <div>
                        <p className="text-xs font-bold text-[#E50914] uppercase tracking-widest mb-1">
                          {item.releaseLabel || "Coming 2027"}
                        </p>
                        <h3 className="text-2xl font-bold mb-2">{item.title}</h3>
                        <p className="text-sm text-[#b3b3b3] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleReminder(item.id)}
                          className={`inline-flex items-center gap-2 px-5 py-2 rounded font-semibold text-sm transition-colors ${
                            reminded
                              ? "bg-white text-black"
                              : "bg-[#E50914] hover:bg-[#c11119] text-white"
                          }`}
                        >
                          {reminded ? (
                            <>
                              <Check className="w-4 h-4" />
                              Reminder Set
                            </>
                          ) : (
                            <>
                              <Bell className="w-4 h-4" />
                              Remind Me
                            </>
                          )}
                        </button>
                        <Link
                          href={`/watch/${item.id}`}
                          onClick={() => play("play")}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-white/30 hover:border-white text-sm"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          Teaser
                        </Link>
                        <button
                          type="button"
                          onClick={() => openDetailsModal(item)}
                          className="text-xs text-[#b3b3b3] hover:text-white underline ml-auto"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <CarouselRow title="New on KALPANAFLIX" items={newArrivals} />
        <CarouselRow title="Top 10 in Kalpana's World Today" items={top10} ranked />
        <CarouselRow title="Worth the Wait" items={STORY_CATALOG.slice(4, 12)} />
      </main>

      <Footer variant="browse" />
    </div>
  );
}
