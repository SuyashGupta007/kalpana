"use client";

import React, { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TitleCard } from "@/components/TitleCard";
import { Footer } from "@/components/Footer";
import { CONTENT_ROWS, STORY_CATALOG, getStoryById } from "@/data/catalog";
import { useAudio } from "@/components/AudioProvider";

export default function GenreBrowsePage() {
  const params = useParams<{ slug: string }>();
  const { play } = useAudio();
  const slug = decodeURIComponent(params.slug || "all").toLowerCase();
  const [sort, setSort] = useState<"suggested" | "year" | "az" | "za">("suggested");

  const { heading, items } = useMemo(() => {
    const row = CONTENT_ROWS.find((r) => r.slug.toLowerCase() === slug);
    let base = row
      ? (row.itemIds.map((id) => getStoryById(id)).filter(Boolean) as typeof STORY_CATALOG)
      : STORY_CATALOG.filter(
          (i) =>
            i.genres.some((g) => g.toLowerCase() === slug) ||
            i.moods.some((m) => m.toLowerCase() === slug) ||
            slug === "all"
        );
    if (base.length === 0) base = STORY_CATALOG;

    const sorted = [...base].sort((a, b) => {
      if (sort === "year") return b.year - a.year;
      if (sort === "az") return a.title.localeCompare(b.title);
      if (sort === "za") return b.title.localeCompare(a.title);
      return b.matchScore - a.matchScore;
    });

    const formatted =
      row?.title ||
      slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

    return { heading: formatted, items: sorted };
  }, [slug, sort]);

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 pt-28 pb-16">
        <Link
          href="/browse"
          onClick={() => play("nav")}
          className="inline-flex items-center gap-1.5 text-sm text-[#b3b3b3] hover:text-white mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">{heading}</h1>
            <p className="text-sm text-[#b3b3b3] mt-1">
              {items.length} curated stories
            </p>
          </div>
          <select
            aria-label="Sort stories"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as typeof sort);
              play("click");
            }}
            className="bg-black border border-white/40 text-white text-sm px-3.5 py-2 rounded-sm"
          >
            <option value="suggested">Suggestions For You</option>
            <option value="year">Year Released</option>
            <option value="az">Title A–Z</option>
            <option value="za">Title Z–A</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <TitleCard key={item.id} item={item} />
          ))}
        </div>
      </main>

      <Footer variant="browse" />
    </div>
  );
}
