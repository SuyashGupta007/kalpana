"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Play,
  Plus,
  Check,
  ThumbsUp,
  Share2,
  ArrowLeft,
  ExternalLink,
  Bell,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSimilarItems, getStoryById } from "@/data/catalog";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";

export default function TitleDetailsPage() {
  const params = useParams<{ id: string }>();
  const item = getStoryById(params.id || "");
  const { activeProfile, toggleMyList, toggleLike, toggleReminder } = useApp();
  const { play } = useAudio();
  const [season, setSeason] = useState(1);
  const [copied, setCopied] = useState(false);

  if (!item) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-24">
          <h1 className="text-4xl font-bold mb-3">Story not found</h1>
          <p className="text-[#b3b3b3] mb-6">
            We couldn&apos;t locate that chapter in Kalpana&apos;s archive.
          </p>
          <Link
            href="/browse"
            className="px-6 py-2.5 rounded bg-white text-black font-semibold"
          >
            Back to Home
          </Link>
        </div>
        <Footer variant="browse" />
      </div>
    );
  }

  const inList = activeProfile.myList.includes(item.id);
  const liked = activeProfile.likes.includes(item.id);
  const reminded = activeProfile.reminders.includes(item.id);
  const seasons = Array.from(new Set(item.episodes.map((ep) => ep.season))).sort();
  const episodes = item.episodes.filter((ep) => ep.season === season);
  const similar = getSimilarItems(item, 6);

  const share = async () => {
    play("click");
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      {/* Full-bleed Hero */}
      <section className="relative min-h-[540px] sm:min-h-[620px] flex items-end overflow-hidden bg-black">
        <img
          src={item.backdrop}
          alt={item.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/40 to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/90 via-black/40 to-transparent" />

        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-6 md:px-12 pb-12 pt-28">
          <Link
            href="/browse"
            onClick={() => play("nav")}
            className="inline-flex items-center gap-1.5 text-sm text-[#d4d4d4] hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Browse
          </Link>

          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-sm bg-[#E50914] text-xs font-black text-white">
              K
            </span>
            <span className="text-xs uppercase tracking-[0.24em] text-white/80 font-semibold">
              {item.kind}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-4 max-w-3xl">
            {item.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm mb-4">
            <span className="text-[#46d369] font-bold">
              {item.matchScore}% Match
            </span>
            <span>{item.year}</span>
            <span className="px-1.5 py-0.5 border border-white/40 text-xs rounded-[2px]">
              {item.maturityRating}
            </span>
            <span>{item.durationLabel}</span>
            <span className="px-1.5 py-0.5 border border-white/40 text-xs rounded-[2px]">
              {item.quality}
            </span>
          </div>

          <p className="text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed mb-7">
            {item.description}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/watch/${item.id}`}
              onClick={() => play("play")}
              className="inline-flex items-center gap-2 bg-white hover:bg-white/85 text-black font-bold px-8 h-12 rounded-md text-base transition-colors"
            >
              <Play className="w-5 h-5 fill-black" />
              Play
            </Link>
            {item.comingSoon && (
              <button
                type="button"
                onClick={() => toggleReminder(item.id)}
                className="inline-flex items-center gap-2 px-5 h-12 rounded-md border border-white/40 bg-black/50 hover:border-white text-sm font-semibold"
              >
                <Bell className="w-4 h-4" />
                {reminded ? "Reminder Set" : "Remind Me"}
              </button>
            )}
            <button
              type="button"
              onClick={() => toggleMyList(item.id)}
              className="inline-flex items-center gap-2 px-5 h-12 rounded-md border border-white/40 bg-[#232323]/80 hover:border-white text-sm font-semibold"
            >
              {inList ? (
                <>
                  <Check className="w-4 h-4 text-[#46d369]" />
                  In My List
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  My List
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleLike(item.id)}
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors ${
                liked
                  ? "bg-white text-black border-white"
                  : "border-white/40 hover:border-white bg-[#232323]/80"
              }`}
              aria-label="Like"
            >
              <ThumbsUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={share}
              className="w-12 h-12 rounded-full border border-white/40 hover:border-white bg-[#232323]/80 flex items-center justify-center"
              aria-label="Share"
              title={copied ? "Link copied" : "Copy link"}
            >
              {copied ? (
                <Check className="w-5 h-5 text-[#46d369]" />
              ) : (
                <Share2 className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </section>

      <main className="max-w-[1320px] mx-auto px-6 md:px-12 py-12 space-y-14">
        {/* Credits + Original link */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-white/10 pb-10">
          <div className="md:col-span-2 flex items-center gap-4">
            <div className="flex -space-x-3 shrink-0">
              <img
                src="/media/avatar.jpg"
                alt="Kalpana"
                className="w-14 h-14 rounded-full object-cover ring-2 ring-[#141414]"
              />
              <img
                src={item.poster}
                alt={item.title}
                className="w-14 h-14 rounded-full object-cover ring-2 ring-[#141414]"
              />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                Curated from 𝕾𝖆𝖓𝖆✨ (@kalpana_0401_)
              </h2>
              <p className="text-sm text-[#b3b3b3]">
                {item.memoryCount} memories across {item.chapterCount} chapters · Published {item.dateLabel}
              </p>
              {item.permalink && (
                <a
                  href={item.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-white underline mt-1.5"
                >
                  Open original post on Instagram
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="text-sm space-y-2 text-[#b3b3b3]">
            <p>
              <span className="text-[#737373]">Featuring: </span>
              <span className="text-white">{item.cast.join(", ")}</span>
            </p>
            <p>
              <span className="text-[#737373]">Genres: </span>
              <span className="text-white">{item.genres.join(", ")}</span>
            </p>
            <p>
              <span className="text-[#737373]">Language: </span>
              <span className="text-white">{item.language}</span>
            </p>
          </div>
        </section>

        {/* Episodes */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Episodes &amp; Chapters</h2>
            {seasons.length > 1 && (
              <select
                value={season}
                onChange={(e) => {
                  setSeason(Number(e.target.value));
                  play("click");
                }}
                className="bg-[#242424] border border-white/25 px-4 py-2 rounded text-sm"
              >
                {seasons.map((s) => (
                  <option key={s} value={s}>
                    Season {s}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {episodes.map((ep) => (
              <Link
                key={ep.id}
                href={`/watch/${item.id}?ep=${encodeURIComponent(ep.id)}`}
                onClick={() => play("play")}
                className="flex flex-col sm:flex-row sm:items-center gap-5 py-5 px-3 hover:bg-white/5 transition-colors group"
              >
                <span className="hidden sm:block w-8 text-2xl text-[#b3b3b3] text-center">
                  {ep.number}
                </span>
                <div className="relative w-full sm:w-44 aspect-video rounded overflow-hidden shrink-0">
                  <img
                    src={ep.thumbnail}
                    alt={ep.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="w-10 h-10 rounded-full border border-white flex items-center justify-center bg-black/60">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <h3 className="text-base font-semibold text-white">
                      {ep.title}
                    </h3>
                    <span className="text-xs text-[#b3b3b3]">
                      {ep.durationSec}s · {ep.dateLabel}
                    </span>
                  </div>
                  <p className="text-sm text-[#b3b3b3]">{ep.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* More Like This */}
        <section>
          <h2 className="text-2xl font-bold mb-6">More Like This</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {similar.map((sim) => (
              <Link
                key={sim.id}
                href={`/title/${sim.id}`}
                onClick={() => play("contentSelect")}
                className="bg-[#1e1e1e] hover:bg-[#282828] rounded-lg overflow-hidden border border-white/10 transition-colors"
              >
                <img
                  src={sim.backdrop}
                  alt={sim.title}
                  className="w-full aspect-video object-cover"
                />
                <div className="p-4">
                  <p className="text-xs text-[#46d369] font-bold mb-1">
                    {sim.matchScore}% Match · {sim.year}
                  </p>
                  <h3 className="text-base font-bold mb-1">{sim.title}</h3>
                  <p className="text-xs text-[#b3b3b3] line-clamp-2">
                    {sim.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer variant="browse" />
    </div>
  );
}
