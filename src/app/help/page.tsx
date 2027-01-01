"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Volume2,
  PlayCircle,
  Users,
  Shield,
  CheckCircle2,
  Plus,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAudio } from "@/components/AudioProvider";

const HELP_FAQS = [
  {
    q: "Why don't I hear sound effects right away?",
    a: "Modern browsers block Web Audio playback until your first click or key press. Once you interact with any button or press Test Sound below, KALPANAFLIX unlocks its original Web Audio API sound engine automatically.",
  },
  {
    q: "How do I add native .mp4 videos for the reels?",
    a: "Place authorized .mp4 files inside public/media/videos/ and update the matching episode's mediaUrl and mediaType ('video') in src/data/catalog.ts. The custom player automatically detects HTML5 video with subtitles, speed, and fullscreen controls.",
  },
  {
    q: "How do I connect MongoDB?",
    a: "Set MONGODB_URI in .env.local (see .env.example). If MONGODB_URI is unset or unreachable, KALPANAFLIX seamlessly persists accounts, profiles, My List, likes, and watch progress to data/kalpanaflix-db.json.",
  },
  {
    q: "What are the keyboard shortcuts in the video player?",
    a: "Press Space or K to play/pause, Left/Right arrows to skip ±10 seconds, Up/Down arrows for volume, M to mute, F for fullscreen, C for subtitles, N for next episode, and Esc to exit.",
  },
];

const CATEGORIES = [
  { icon: PlayCircle, title: "Watching & Player", desc: "Fullscreen, subtitles, speed, autoplay, keyboard controls.", href: "/watch/sana-origin-story" },
  { icon: Volume2, title: "Sound & Audio", desc: "Master volume, category mixer, mute toggle, autoplay rules.", href: "/account#audio" },
  { icon: Users, title: "Profiles & PIN Lock", desc: "Create profiles, choose avatars, manage maturity ratings.", href: "/profiles/manage" },
  { icon: Shield, title: "Account & Security", desc: "Email, password recovery, membership plans, billing.", href: "/account" },
];

export default function HelpCentrePage() {
  const { play } = useAudio();
  const [search, setSearch] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [sent, setSent] = useState(false);

  const filteredFaqs = HELP_FAQS.filter(
    (f) =>
      !search.trim() ||
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[1060px] mx-auto px-4 sm:px-6 md:px-10 pt-28 pb-20 space-y-12">
        {/* Search Banner */}
        <section className="text-center space-y-5 bg-gradient-to-b from-[#1f0d12] to-[#141414] border border-white/10 rounded-2xl px-6 py-12">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            How can we help?
          </h1>
          <div className="relative max-w-xl mx-auto">
            <Search className="w-5 h-5 text-[#b3b3b3] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search help articles (audio, MongoDB, video, shortcuts...)"
              className="w-full h-12 pl-12 pr-4 rounded-md bg-black/80 border border-white/30 text-white placeholder:text-[#808080] focus:outline-none focus:ring-2 focus:ring-white"
            />
          </div>
        </section>

        {/* Quick Categories */}
        <section id="ways-to-watch" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.title}
                href={c.href}
                onClick={() => play("nav")}
                className="bg-[#181818] hover:bg-[#222] border border-white/10 rounded-xl p-5 space-y-2.5 transition-colors"
              >
                <Icon className="w-7 h-7 text-[#E50914]" />
                <h2 className="text-base font-bold">{c.title}</h2>
                <p className="text-xs text-[#b3b3b3] leading-relaxed">{c.desc}</p>
              </Link>
            );
          })}
        </section>

        {/* Interactive Audio Diagnostic */}
        <section className="bg-[#181818] border border-white/10 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Audio System Self-Check</h2>
            <p className="text-sm text-[#b3b3b3]">
              Verify Web Audio API chimes are working cleanly on your device.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => play("startup", true)}
              className="px-4 py-2 rounded bg-[#E50914] hover:bg-[#c11119] text-sm font-semibold"
            >
              Play Startup Swell
            </button>
            <button
              type="button"
              onClick={() => play("profileSelect", true)}
              className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 text-sm"
            >
              Play Profile Chime
            </button>
          </div>
        </section>

        {/* FAQs */}
        <section id="faq" className="space-y-3">
          <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
          {filteredFaqs.map((faq, idx) => {
            const open = openIdx === idx;
            return (
              <div key={faq.q} className="bg-[#1d1d1d] rounded-lg overflow-hidden border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    play(open ? "menuClose" : "menuOpen");
                    setOpenIdx(open ? null : idx);
                  }}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-semibold hover:bg-white/5"
                >
                  <span>{faq.q}</span>
                  {open ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </button>
                {open && (
                  <div className="px-6 pb-5 text-sm text-[#d4d4d4] leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Contact Form */}
        <section id="contact" className="bg-[#181818] border border-white/10 rounded-xl p-6 sm:p-8 space-y-5">
          <h2 className="text-2xl font-bold">Contact Support</h2>
          {sent ? (
            <div className="flex items-center gap-2.5 text-[#46d369] bg-[#46d369]/10 border border-[#46d369]/30 p-4 rounded-lg text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Message logged! We&apos;ll respond to your inquiry shortly.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                play("success");
                setSent(true);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  className="h-11 px-4 rounded bg-[#111] border border-white/25 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  className="h-11 px-4 rounded bg-[#111] border border-white/25 text-sm"
                />
              </div>
              <textarea
                required
                rows={4}
                placeholder="Describe how we can help..."
                className="w-full p-4 rounded bg-[#111] border border-white/25 text-sm"
              />
              <button
                type="submit"
                className="px-7 py-2.5 rounded bg-[#E50914] hover:bg-[#c11119] font-semibold text-sm"
              >
                Send Message
              </button>
            </form>
          )}
        </section>
      </main>

      <Footer variant="browse" />
    </div>
  );
}
