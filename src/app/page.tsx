"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  ChevronLeft,
  Globe,
  ChevronDown,
  Plus,
  X,
  Tv,
  Download,
  Compass,
  Users,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Footer } from "@/components/Footer";
import { useAudio } from "@/components/AudioProvider";
import { useApp } from "@/components/AppProvider";
import { getTop10Items, STORY_CATALOG } from "@/data/catalog";

const FAQ_ITEMS = [
  {
    q: "What is KALPANAFLIX?",
    a: "KALPANAFLIX is a personal cinema-grade streaming platform featuring curated stories, reels, collections, and memories from @kalpana_0401_. Experience every chapter with full-screen playback, custom mood rows, profiles, watch progress, and synthesized Web Audio feedback.",
  },
  {
    q: "How much does KALPANAFLIX cost?",
    a: "Choose plans modeled on familiar tiers starting at ₹149/month (Mobile 480p), ₹199/month (Basic 720p), ₹499/month (Standard 1080p), up to ₹649/month (Premium 4K + Spatial Audio). For this personal showcase, no real payment is ever charged.",
  },
  {
    q: "Where can I watch?",
    a: "Watch anywhere — on desktop browsers, tablets, and mobile phones. Every layout adapts seamlessly across breakpoints, with keyboard navigation, fullscreen playback, and instant search across chapters and moods.",
  },
  {
    q: "How does the audio system work?",
    a: "KALPANAFLIX includes an original Web Audio API sound system with synthesized UI clicks, navigation chimes, modal sweeps, profile tones, and playback feedback — zero copyrighted audio clips. Customize individual category volumes or mute globally from the header or Account settings.",
  },
  {
    q: "Can I create multiple profiles?",
    a: "Yes! Create up to 6 personalized profiles with real @kalpana_0401_ portrait avatars, custom language, maturity ratings, autoplay controls, optional 4-digit PIN locks, and independent My List / Watch Progress state persisted to MongoDB (or local JSON fallback).",
  },
  {
    q: "What media is featured on KALPANAFLIX?",
    a: "All portraits, hero banners, posters, and story chapters use authorized public media from @kalpana_0401_ stored locally in public/media/ so nothing breaks from expired CDN URLs. You can also drop local .mp4 videos in public/media/videos/ for native video streaming.",
  },
];

const REASONS = [
  {
    title: "Enjoy on your big screen",
    desc: "Cinematic widescreen hero banners, adaptive carousels, and full-screen playback built for every viewport.",
    icon: Tv,
  },
  {
    title: "Offline-ready local archive",
    desc: "Authorized media saved locally for instant loading, crisp thumbnails, and zero broken external links.",
    icon: Download,
  },
  {
    title: "Watch by mood & chapter",
    desc: "Switch between Glam, Chail & City, Desi Vibes, Late Night, Monochrome, and unfiltered comedy reels.",
    icon: Compass,
  },
  {
    title: "Create personalized profiles",
    desc: "Independent watchlists, PIN locks, likes, search history, and custom audio mixes for every viewer.",
    icon: Users,
  },
];

const COLLAGE_POSTERS = STORY_CATALOG.slice(0, 14);

export default function LandingPage() {
  const router = useRouter();
  const { play } = useAudio();
  const { authenticated, openDetailsModal } = useApp();
  const [email, setEmail] = useState("");
  const [bottomEmail, setBottomEmail] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [lang, setLang] = useState("English");
  const trendRef = useRef<HTMLDivElement>(null);

  const top10 = getTop10Items();

  const handleGetStarted = (e: React.FormEvent, value: string) => {
    e.preventDefault();
    play("contentSelect");
    const target = value.trim()
      ? `/signup?email=${encodeURIComponent(value.trim())}`
      : "/signup";
    router.push(target);
  };

  const scrollTrending = (dir: "left" | "right") => {
    play("click");
    trendRef.current?.scrollBy({
      left: dir === "right" ? 560 : -560,
      behavior: "smooth",
    });
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Header matching netflix.com/in/ (88px height) */}
      <header className="relative z-30 h-[88px] max-w-[1240px] mx-auto px-5 sm:px-8 flex items-center justify-between">
        <Link href="/" onClick={() => play("nav")} aria-label="KALPANAFLIX">
          <BrandLogo size="lg" className="h-8 sm:h-10" />
        </Link>

        <div className="flex items-center gap-3">
          <div className="relative inline-flex items-center">
            <Globe className="w-4 h-4 absolute left-2.5 text-white pointer-events-none" />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => {
                setLang(e.target.value);
                play("click");
              }}
              className="appearance-none bg-[#161616]/80 border border-white/40 text-white text-sm font-medium rounded pl-8 pr-7 h-8 focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              <option value="English">English</option>
              <option value="हिन्दी">हिन्दी</option>
              <option value="ਪੰਜਾਬੀ">ਪੰਜਾਬੀ</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2 text-white pointer-events-none" />
          </div>

          <Link
            href={authenticated ? "/profiles" : "/login"}
            onClick={() => play("click")}
            className="inline-flex items-center justify-center bg-[#E50914] hover:bg-[#c11119] active:bg-[#99161d] text-white text-sm font-semibold rounded px-4 h-8 transition-colors"
          >
            {authenticated ? "Open App" : "Sign In"}
          </Link>
        </div>
      </header>

      {/* Hero with tilted poster collage + deep vignette */}
      <section className="relative -mt-[88px] min-h-[640px] sm:min-h-[700px] lg:min-h-[740px] flex items-center justify-center overflow-hidden pt-[88px] pb-20">
        {/* Background Collage */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-7 gap-3 -rotate-6 scale-125 opacity-60 animate-subtle-drift">
            {[...COLLAGE_POSTERS, ...COLLAGE_POSTERS].map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="aspect-[2/3] rounded-md overflow-hidden bg-[#141414]"
              >
                <img
                  src={item.poster}
                  alt=""
                  className="w-full h-full object-cover object-top"
                />
              </div>
            ))}
          </div>
          {/* Multi-stop dark gradient matching netflix.com/in/ */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.52) 45%, rgba(0,0,0,0.92) 92%, #000000 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.85) 85%)",
            }}
          />
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 max-w-[660px] mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-xs font-medium text-white/90 mb-5">
            <Sparkles className="w-3.5 h-3.5 text-[#E50914]" />
            Featuring @kalpana_0401_ • 24+ Real Moments &amp; Chapters
          </div>

          <h1 className="text-[36px] sm:text-[48px] lg:text-[60px] font-black leading-[1.08] tracking-tight mb-4 drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
            Unlimited stories, reels, and memories
          </h1>
          <p className="text-[18px] sm:text-[21px] font-semibold text-white/95 mb-6">
            Starts at ₹149. Stream every chapter anytime.
          </p>
          <p className="text-[15px] sm:text-[16px] text-white/90 mb-4">
            Ready to watch? Enter your email to create or restart your membership.
          </p>

          <form
            onSubmit={(e) => handleGetStarted(e, email)}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 max-w-[588px] mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              aria-label="Email address"
              className="flex-1 h-[56px] px-4 rounded bg-[#161616]/80 border border-white/40 text-white text-base placeholder:text-[#b3b3b3] focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="submit"
              className="h-[56px] px-7 rounded bg-[#E50914] hover:bg-[#c11119] active:bg-[#99161d] text-white text-[20px] sm:text-[22px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              Get Started
              <ChevronRight className="w-6 h-6" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
            <Link
              href="/browse"
              onClick={() => play("profileSelect")}
              className="text-white/90 hover:text-white underline underline-offset-4 font-medium"
            >
              Explore Kalpana&apos;s World now →
            </Link>
            <Link
              href="/login"
              onClick={() => play("nav")}
              className="text-[#b3b3b3] hover:text-white transition-colors"
            >
              Use demo login (kalpana@kalpanaflix.app)
            </Link>
          </div>
        </div>
      </section>

      {/* Signature Netflix Curved Pink/Red Gradient Divider */}
      <div className="nf-curve-container">
        <div className="nf-curve-arc" />
      </div>

      {/* Main Content Sections */}
      <main className="relative z-10 max-w-[1180px] mx-auto px-5 sm:px-8 space-y-16 pb-16">
        {/* Trending Now Ranked 1-10 Carousel */}
        <section className="relative group/trend">
          <h2 className="text-[22px] sm:text-[26px] font-bold mb-5">
            Trending Now
          </h2>

          <div className="relative">
            <button
              type="button"
              onClick={() => scrollTrending("left")}
              aria-label="Scroll trending left"
              className="hidden sm:flex items-center justify-center absolute -left-3 top-1/2 -translate-y-1/2 z-30 w-7 h-[120px] rounded-lg bg-[#1a1a1a]/90 hover:bg-[#2f2f2f] text-white border border-white/10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              ref={trendRef}
              className="flex gap-6 sm:gap-9 overflow-x-auto no-scrollbar scroll-smooth py-4 px-2 sm:px-6"
            >
              {top10.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => play("hover")}
                  onClick={() => openDetailsModal(item)}
                  className="relative shrink-0 group text-left transition-transform duration-300 hover:scale-[1.06]"
                >
                  <div className="w-[156px] sm:w-[180px] h-[220px] sm:h-[252px] rounded-lg overflow-hidden bg-[#141414] shadow-[0_8px_28px_rgba(0,0,0,0.85)] border border-white/10">
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center justify-center w-5 h-5 rounded-sm bg-[#E50914] text-[11px] font-black text-white">
                      K
                    </span>
                  </div>
                  <span className="nf-rank-number absolute -left-4 sm:-left-6 bottom-1 text-[88px] sm:text-[108px] tracking-tighter pointer-events-none">
                    {idx + 1}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollTrending("right")}
              aria-label="Scroll trending right"
              className="hidden sm:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-30 w-7 h-[120px] rounded-lg bg-[#1a1a1a]/90 hover:bg-[#2f2f2f] text-white border border-white/10 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* More reasons to join (4 navy->burgundy cards) */}
        <section>
          <h2 className="text-[22px] sm:text-[26px] font-bold mb-5">
            More reasons to join
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REASONS.map((reason) => {
              const Icon = reason.icon;
              return (
                <div
                  key={reason.title}
                  className="nf-reason-card p-6 min-h-[240px] flex flex-col justify-between border border-white/5 hover:border-white/15 transition-colors"
                >
                  <div>
                    <h3 className="text-[20px] sm:text-[22px] font-bold mb-3 leading-snug">
                      {reason.title}
                    </h3>
                    <p className="text-[14px] text-white/75 leading-relaxed">
                      {reason.desc}
                    </p>
                  </div>
                  <div className="flex justify-end pt-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#e50914]/35 via-[#b82869]/40 to-[#4061e7]/40 border border-white/10 flex items-center justify-center shadow-lg">
                      <Icon className="w-7 h-7 text-pink-200" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ Accordion */}
        <section id="faq">
          <h2 className="text-[22px] sm:text-[26px] font-bold mb-5">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="bg-[#2d2d2d]">
                  <button
                    type="button"
                    onClick={() => {
                      play(isOpen ? "menuClose" : "menuOpen");
                      setOpenFaq(isOpen ? null : idx);
                    }}
                    className="w-full h-[72px] sm:h-[84px] px-6 flex items-center justify-between text-left text-[18px] sm:text-[22px] font-medium hover:bg-[#414141] transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <X className="w-7 h-7 shrink-0 ml-4" />
                    ) : (
                      <Plus className="w-7 h-7 shrink-0 ml-4" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 py-5 border-t border-black text-[16px] sm:text-[18px] text-white/90 leading-relaxed bg-[#2d2d2d]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Email CTA */}
        <section className="text-center pt-4">
          <p className="text-[15px] sm:text-[16px] text-white/90 mb-4">
            Ready to watch? Enter your email to create or restart your membership.
          </p>
          <form
            onSubmit={(e) => handleGetStarted(e, bottomEmail)}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 max-w-[740px] mx-auto"
          >
            <input
              type="email"
              value={bottomEmail}
              onChange={(e) => setBottomEmail(e.target.value)}
              placeholder="Email address"
              aria-label="Email address"
              className="flex-1 h-[56px] px-4 rounded bg-[#161616]/80 border border-white/40 text-white text-base placeholder:text-[#b3b3b3] focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="submit"
              className="h-[56px] px-8 rounded bg-[#E50914] hover:bg-[#c11119] text-white text-[20px] sm:text-[22px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              Get Started
              <ChevronRight className="w-6 h-6" />
            </button>
          </form>
        </section>
      </main>

      <Footer variant="default" />
    </div>
  );
}
