"use client";

import React from "react";
import Link from "next/link";
import { Globe, ChevronDown } from "lucide-react";
import { useAudio } from "@/components/AudioProvider";

interface FooterProps {
  variant?: "default" | "auth" | "browse";
}

const FOOTER_COLUMNS = [
  [
    { label: "FAQ", href: "/help#faq" },
    { label: "Help Centre", href: "/help" },
    { label: "Account", href: "/account" },
    { label: "Media Centre", href: "/browse/new" },
  ],
  [
    { label: "Membership", href: "/account/membership" },
    { label: "Ways to Watch", href: "/help#ways-to-watch" },
    { label: "Terms of Use", href: "/legal/terms" },
    { label: "Privacy", href: "/legal/privacy" },
  ],
  [
    { label: "Cookie Preferences", href: "/legal/cookies" },
    { label: "Audio Preferences", href: "/account#audio" },
    { label: "Browse by Mood", href: "/browse/languages" },
    { label: "My List", href: "/my-list" },
  ],
  [
    { label: "TV Shows", href: "/browse/tv-shows" },
    { label: "Movies", href: "/browse/movies" },
    { label: "Notifications", href: "/notifications" },
    { label: "Contact Us", href: "/help#contact" },
  ],
];

const AUTH_LINKS = [
  { label: "FAQ", href: "/help#faq" },
  { label: "Help Centre", href: "/help" },
  { label: "Terms of Use", href: "/legal/terms" },
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Cookie Preferences", href: "/legal/cookies" },
  { label: "Corporate Information", href: "/legal/terms" },
];

export function Footer({ variant = "default" }: FooterProps) {
  const { play } = useAudio();
  const [lang, setLang] = React.useState("English");

  if (variant === "auth") {
    return (
      <footer className="w-full bg-[#161616] text-[#b3b3b3] border-t border-white/5 mt-auto">
        <div className="max-w-[1140px] mx-auto px-6 md:px-10 py-10">
          <p className="text-[15px] mb-6">
            Questions? Call{" "}
            <Link
              href="/help#contact"
              onClick={() => play("nav")}
              className="underline hover:text-white transition-colors"
            >
              000-800-919-1743 (Toll-Free)
            </Link>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[13px] mb-6">
            {AUTH_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => play("nav")}
                className="underline text-[#b3b3b3] hover:text-white transition-colors w-fit"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="relative inline-flex items-center">
            <Globe className="w-4 h-4 absolute left-3 text-white pointer-events-none" />
            <select
              aria-label="Select Language"
              value={lang}
              onChange={(e) => {
                setLang(e.target.value);
                play("click");
              }}
              className="appearance-none bg-[#141414] border border-white/30 text-white text-sm rounded pl-9 pr-8 py-1.5 hover:border-white/60 focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              <option value="English">English</option>
              <option value="हिन्दी">हिन्दी</option>
              <option value="ਪੰਜਾਬੀ">ਪੰਜਾਬੀ</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 text-white pointer-events-none" />
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      className={`w-full text-[#b3b3b3] ${
        variant === "browse" ? "bg-[#141414] pt-16 pb-12" : "bg-black pt-14 pb-16"
      }`}
    >
      <div className="max-w-[1140px] mx-auto px-6 md:px-10">
        <p className="text-[15px] mb-7">
          Questions? Call{" "}
          <Link
            href="/help#contact"
            onClick={() => play("nav")}
            className="underline hover:text-white transition-colors"
          >
            000-800-919-1743
          </Link>
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3.5 text-[14px] mb-8">
          {FOOTER_COLUMNS.map((col, idx) => (
            <ul key={idx} className="space-y-3">
              {col.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => play("nav")}
                    className="underline decoration-[#b3b3b3]/60 underline-offset-2 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="relative inline-flex items-center">
            <Globe className="w-4 h-4 absolute left-3 text-white pointer-events-none" />
            <select
              aria-label="Select Language"
              value={lang}
              onChange={(e) => {
                setLang(e.target.value);
                play("click");
              }}
              className="appearance-none bg-[#161616]/80 border border-white/35 text-white text-sm font-medium rounded pl-9 pr-8 py-1.5 hover:border-white/70 focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              <option value="English">English</option>
              <option value="हिन्दी">हिन्दी</option>
              <option value="ਪੰਜਾਬੀ">ਪੰਜਾਬੀ</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 text-white pointer-events-none" />
          </div>
          <Link
            href="/account#audio"
            onClick={() => play("nav")}
            className="text-xs px-3 py-1.5 border border-white/25 hover:border-white/60 rounded text-[#b3b3b3] hover:text-white transition-colors"
          >
            Audio &amp; Sound Settings
          </Link>
        </div>

        <p className="text-[13px] text-[#808080] mb-3">KALPANAFLIX India</p>
        <p className="text-[12px] text-[#737373] max-w-3xl leading-relaxed">
          Crafted as an original personal streaming showcase featuring authorized
          media from{" "}
          <a
            href="https://www.instagram.com/kalpana_0401_/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white"
          >
            @kalpana_0401_
          </a>{" "}
          with synthesized Web Audio API sound effects. All brand marks, audio
          cues, and UI code are original.
        </p>
      </div>
    </footer>
  );
}
