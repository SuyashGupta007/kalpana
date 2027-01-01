"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Plus } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";
import type { Profile } from "@/types/kalpanaflix";

const GUEST_PROFILES: Profile[] = [
  {
    id: "prof-sana",
    name: "Kalpana",
    avatar: "/media/avatar.jpg",
    isKids: false,
    language: "English",
    maturityRating: "U/A 16+",
    autoplayNext: true,
    autoplayPreviews: true,
    pin: null,
    myList: [],
    likes: [],
    watchProgress: {},
    recentSearches: [],
    notificationsRead: [],
    reminders: [],
  },
  {
    id: "prof-bestie",
    name: "Bestie",
    avatar: "/media/post-05.jpg",
    isKids: false,
    language: "English",
    maturityRating: "U/A 16+",
    autoplayNext: true,
    autoplayPreviews: true,
    pin: null,
    myList: [],
    likes: [],
    watchProgress: {},
    recentSearches: [],
    notificationsRead: [],
    reminders: [],
  },
  {
    id: "prof-memories",
    name: "Memories",
    avatar: "/media/post-06.jpg",
    isKids: false,
    language: "Hindi",
    maturityRating: "U/A 13+",
    autoplayNext: true,
    autoplayPreviews: true,
    pin: null,
    myList: [],
    likes: [],
    watchProgress: {},
    recentSearches: [],
    notificationsRead: [],
    reminders: [],
  },
  {
    id: "prof-kids",
    name: "Vibes Only",
    avatar: "/media/post-09.jpg",
    isKids: true,
    language: "English",
    maturityRating: "U",
    autoplayNext: true,
    autoplayPreviews: true,
    pin: null,
    myList: [],
    likes: [],
    watchProgress: {},
    recentSearches: [],
    notificationsRead: [],
    reminders: [],
  },
];

export default function ProfilesPage() {
  const router = useRouter();
  const { user, selectProfile } = useApp();
  const { play } = useAudio();
  const [pinTarget, setPinTarget] = useState<Profile | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const profiles = user?.profiles?.length ? user.profiles : GUEST_PROFILES;

  const handleSelect = async (profile: Profile) => {
    if (profile.pin) {
      play("modalOpen");
      setPinTarget(profile);
      setPinInput("");
      setPinError(null);
      return;
    }
    play("profileSelect");
    await selectProfile(profile.id);
    router.push("/browse");
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinTarget) return;
    const res = await selectProfile(pinTarget.id, pinInput);
    if (!res.ok) {
      play("error");
      setPinError(res.error || "Incorrect PIN.");
      return;
    }
    play("profileSelect");
    setPinTarget(null);
    router.push("/browse");
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col">
      <header className="h-[72px] px-6 md:px-12 flex items-center">
        <Link href="/browse" onClick={() => play("nav")}>
          <BrandLogo size="sm" className="h-7" />
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-16">
        <h1 className="text-[32px] sm:text-[48px] font-medium tracking-tight mb-10 text-center">
          Who&apos;s watching?
        </h1>

        <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-8 max-w-[960px] mb-12">
          {profiles.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onMouseEnter={() => play("hover")}
              onClick={() => handleSelect(profile)}
              className="group flex flex-col items-center gap-3 w-[124px] sm:w-[156px] focus:outline-none"
            >
              <div className="relative w-[124px] h-[124px] sm:w-[156px] sm:h-[156px] rounded-md overflow-hidden border-[3px] border-transparent group-hover:border-white transition-all duration-200 shadow-lg bg-[#222]">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full object-cover object-top"
                />
                {profile.isKids && (
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 text-[10px] font-black bg-[#E50914] text-white rounded-sm uppercase">
                    Kids
                  </span>
                )}
              </div>
              <span className="text-base sm:text-lg text-[#808080] group-hover:text-white transition-colors truncate max-w-full">
                {profile.name}
              </span>
              {profile.pin && (
                <Lock className="w-3.5 h-3.5 text-[#808080] -mt-2" />
              )}
            </button>
          ))}

          {profiles.length < 6 && (
            <Link
              href="/profiles/manage?add=1"
              onMouseEnter={() => play("hover")}
              onClick={() => play("nav")}
              className="group flex flex-col items-center gap-3 w-[124px] sm:w-[156px]"
            >
              <div className="w-[124px] h-[124px] sm:w-[156px] sm:h-[156px] rounded-md flex items-center justify-center bg-transparent group-hover:bg-white/90 text-[#808080] group-hover:text-[#141414] border-[2px] border-dashed border-[#444] group-hover:border-white transition-all duration-200">
                <Plus className="w-16 h-16 stroke-[1.5]" />
              </div>
              <span className="text-base sm:text-lg text-[#808080] group-hover:text-white transition-colors">
                Add Profile
              </span>
            </Link>
          )}
        </div>

        <Link
          href="/profiles/manage"
          onClick={() => play("click")}
          className="px-7 py-2 border border-[#808080] hover:border-white text-[#808080] hover:text-white text-base tracking-[0.14em] uppercase transition-colors"
        >
          Manage Profiles
        </Link>
      </main>

      {/* Profile PIN Modal */}
      {pinTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6"
          onClick={() => {
            play("modalClose");
            setPinTarget(null);
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handlePinSubmit}
            className="w-full max-w-[400px] bg-[#181818] border border-white/15 rounded-lg p-8 text-center space-y-5"
          >
            <p className="text-xs uppercase tracking-widest text-[#b3b3b3]">
              Profile Lock is currently on
            </p>
            <h2 className="text-2xl font-bold">
              Enter PIN for {pinTarget.name}
            </h2>
            <input
              type="password"
              maxLength={4}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              className="w-40 mx-auto block h-14 text-center text-3xl tracking-[0.5em] bg-[#111] border border-white/40 rounded text-white focus:outline-none focus:ring-2 focus:ring-white"
            />
            {pinError && <p className="text-sm text-[#e87c03]">{pinError}</p>}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  play("modalClose");
                  setPinTarget(null);
                }}
                className="flex-1 h-11 rounded border border-white/30 text-white hover:border-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded bg-white text-black font-semibold hover:bg-white/85"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
