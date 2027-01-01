"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Play,
  Plus,
  Check,
  ThumbsUp,
  Share2,
  X,
  ExternalLink,
  Bell,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";
import { getSimilarItems, getStorySoundtrack } from "@/data/catalog";

export function ContentModal() {
  const {
    activeModalItem,
    closeDetailsModal,
    activeProfile,
    toggleMyList,
    toggleLike,
    toggleReminder,
    openDetailsModal,
  } = useApp();
  const { play } = useAudio();
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedSeason(1);
    setCopied(false);
  }, [activeModalItem?.id]);

  useEffect(() => {
    if (!activeModalItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDetailsModal();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeModalItem, closeDetailsModal]);

  if (!activeModalItem) return null;

  const item = activeModalItem;
  const inList = activeProfile.myList.includes(item.id);
  const liked = activeProfile.likes.includes(item.id);
  const reminded = activeProfile.reminders.includes(item.id);
  const seasons = Array.from(new Set(item.episodes.map((ep) => ep.season))).sort();
  const visibleEpisodes = item.episodes.filter((ep) => ep.season === selectedSeason);
  const similar = getSimilarItems(item, 6);
  const soundtrack = getStorySoundtrack(item.id);

  const handleShare = async () => {
    play("click");
    const url = `${window.location.origin}/title/${item.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm overflow-y-auto px-3 py-8 sm:py-12"
        onClick={closeDetailsModal}
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
      >
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-[880px] mx-auto bg-[#181818] rounded-xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.95)] border border-white/10"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={closeDetailsModal}
            aria-label="Close modal"
            className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-[#181818]/90 hover:bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Hero Artwork */}
          <div className="relative h-[300px] sm:h-[420px] w-full overflow-hidden">
            <img
              src={item.backdrop}
              alt={item.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/25 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#181818]/80 via-transparent to-transparent" />

            <div className="absolute bottom-8 left-6 sm:left-10 right-6 sm:right-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-sm bg-[#E50914] text-[11px] font-black text-white">
                  K
                </span>
                <span className="text-[11px] uppercase tracking-[0.22em] text-white/80 font-semibold">
                  {item.kind === "movie" ? "Original Film" : "Original Series"}
                </span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-4 drop-shadow">
                {item.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/watch/${item.id}`}
                  onClick={() => {
                    play("play");
                    closeDetailsModal();
                  }}
                  className="inline-flex items-center gap-2 bg-white hover:bg-white/85 text-black font-bold px-6 py-2.5 rounded text-sm sm:text-base transition-colors"
                >
                  <Play className="w-5 h-5 fill-black" />
                  Play
                </Link>

                {item.comingSoon && (
                  <button
                    type="button"
                    onClick={() => toggleReminder(item.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded text-sm font-semibold border transition-colors ${
                      reminded
                        ? "bg-white/15 border-white text-white"
                        : "bg-black/40 border-white/40 text-white hover:border-white"
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    {reminded ? "Reminder Set" : "Remind Me"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleMyList(item.id)}
                  aria-label={inList ? "Remove from My List" : "Add to My List"}
                  className="w-10 h-10 rounded-full border border-white/50 hover:border-white bg-[#232323]/80 flex items-center justify-center text-white transition-colors"
                >
                  {inList ? (
                    <Check className="w-5 h-5 text-[#46d369]" />
                  ) : (
                    <Plus className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleLike(item.id)}
                  aria-label={liked ? "Unlike" : "Like"}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                    liked
                      ? "bg-white border-white text-black"
                      : "border-white/50 hover:border-white bg-[#232323]/80 text-white"
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share link"
                  className="w-10 h-10 rounded-full border border-white/50 hover:border-white bg-[#232323]/80 flex items-center justify-center text-white transition-colors"
                  title={copied ? "Link copied!" : "Copy share link"}
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#46d369]" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>

                <Link
                  href={`/title/${item.id}`}
                  onClick={() => {
                    play("nav");
                    closeDetailsModal();
                  }}
                  className="ml-auto text-xs font-medium text-[#b3b3b3] hover:text-white underline underline-offset-4"
                >
                  Open full page
                </Link>
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="px-6 sm:px-10 py-6 space-y-8">
            {/* Metadata + Hugsy-style Avatar Ribbon */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-[#46d369] font-bold">
                    {item.matchScore}% Match
                  </span>
                  <span className="text-[#b3b3b3]">{item.year}</span>
                  <span className="px-1.5 py-0.5 border border-white/40 text-xs rounded-[2px]">
                    {item.maturityRating}
                  </span>
                  <span className="text-[#b3b3b3]">{item.durationLabel}</span>
                  <span className="px-1.5 py-0.5 border border-white/40 text-[11px] rounded-[2px]">
                    {item.quality}
                  </span>
                </div>
                <p className="text-white/90 text-[15px] leading-relaxed">
                  {item.description}
                </p>

                {/* Hugsy-inspired creator story badge */}
                <div className="flex items-center gap-3 pt-2">
                  <div className="flex -space-x-2">
                    <img
                      src="/media/avatar.jpg"
                      alt="Kalpana"
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-[#181818]"
                    />
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-[#181818]"
                    />
                  </div>
                  <p className="text-xs text-[#b3b3b3]">
                    A story by <span className="text-white font-semibold">Kalpana (@kalpana_0401_)</span> · {item.memoryCount} memories across {item.chapterCount} {item.chapterCount === 1 ? "chapter" : "chapters"}
                  </p>
                </div>
              </div>

              <div className="text-[13px] space-y-2.5 text-[#b3b3b3]">
                <p>
                  <span className="text-[#737373]">Featuring: </span>
                  <span className="text-white">{item.cast.join(", ")}</span>
                </p>
                <p>
                  <span className="text-[#737373]">Genres: </span>
                  <span className="text-white">{item.genres.join(", ")}</span>
                </p>
                <p>
                  <span className="text-[#737373]">This story is: </span>
                  <span className="text-white">{item.tags.join(", ")}</span>
                </p>
                <p>
                  <span className="text-[#737373]">Background Score: </span>
                  <span className="text-white">
                    ♪ {soundtrack.title} — {soundtrack.artist}
                  </span>
                </p>
                {item.permalink && (
                  <a
                    href={item.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white underline underline-offset-4 pt-1"
                  >
                    View original on Instagram
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Episodes / Chapters Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Episodes &amp; Chapters</h3>
                {seasons.length > 1 && (
                  <select
                    aria-label="Select Season"
                    value={selectedSeason}
                    onChange={(e) => {
                      setSelectedSeason(Number(e.target.value));
                      play("click");
                    }}
                    className="bg-[#242424] border border-white/25 text-white text-sm font-medium rounded px-3 py-1.5 focus:outline-none"
                  >
                    {seasons.map((s) => (
                      <option key={s} value={s}>
                        Season {s}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="divide-y divide-white/10 border-t border-white/10">
                {visibleEpisodes.map((ep) => (
                  <Link
                    key={ep.id}
                    href={`/watch/${item.id}?ep=${encodeURIComponent(ep.id)}`}
                    onClick={() => {
                      play("play");
                      closeDetailsModal();
                    }}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 py-4 px-2 sm:px-4 hover:bg-white/5 rounded-md transition-colors group"
                  >
                    <span className="hidden sm:block text-xl font-medium text-[#b3b3b3] w-7 text-center shrink-0">
                      {ep.number}
                    </span>
                    <div className="relative w-full sm:w-36 aspect-video rounded overflow-hidden shrink-0 bg-black">
                      <img
                        src={ep.thumbnail}
                        alt={ep.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <span className="w-9 h-9 rounded-full border border-white bg-black/60 flex items-center justify-center">
                          <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <h4 className="text-[15px] font-semibold text-white truncate">
                          {ep.title}
                        </h4>
                        <span className="text-xs text-[#b3b3b3] shrink-0">
                          {Math.round(ep.durationSec)}s · {ep.dateLabel}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#b3b3b3] line-clamp-2 leading-relaxed">
                        {ep.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* More Like This */}
            <div>
              <h3 className="text-xl font-bold text-white mb-4">More Like This</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {similar.map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => openDetailsModal(sim)}
                    className="bg-[#2a2a2a] hover:bg-[#333] rounded-md overflow-hidden text-left transition-colors group"
                  >
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={sim.backdrop}
                        alt={sim.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 right-2 text-[11px] bg-black/70 px-1.5 py-0.5 rounded text-white">
                        {sim.durationLabel}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs text-[#46d369] font-bold">
                          {sim.matchScore}% Match
                        </span>
                        <span className="text-[10px] border border-white/35 px-1 rounded-[2px]">
                          {sim.maturityRating}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-white mb-1 truncate">
                        {sim.title}
                      </p>
                      <p className="text-xs text-[#b3b3b3] line-clamp-2">
                        {sim.tagline}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* About Footer */}
            <div className="pt-4 border-t border-white/10 text-sm text-[#b3b3b3] space-y-1">
              <h4 className="text-lg font-medium text-white mb-2">
                About <span className="font-bold">{item.title}</span>
              </h4>
              <p>
                <span className="text-[#737373]">Creator: </span>
                <span className="text-white">𝕾𝖆𝖓𝖆✨ (@kalpana_0401_)</span>
              </p>
              <p>
                <span className="text-[#737373]">Released: </span>
                <span className="text-white">{item.dateLabel}</span>
              </p>
              <p>
                <span className="text-[#737373]">Story Arcs: </span>
                <span className="text-white">{item.genres.join(", ")}</span>
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
