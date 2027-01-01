"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, Check, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";
import { PROFILE_AVATAR_OPTIONS } from "@/data/catalog";
import type { Profile } from "@/types/kalpanaflix";

export default function ManageProfilesPage() {
  const router = useRouter();
  const { user, setUser, authenticated } = useApp();
  const { play } = useAudio();

  const [editing, setEditing] = useState<Profile | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(PROFILE_AVATAR_OPTIONS[0].src);
  const [language, setLanguage] = useState("English");
  const [maturityRating, setMaturityRating] =
    useState<Profile["maturityRating"]>("U/A 16+");
  const [autoplayNext, setAutoplayNext] = useState(true);
  const [autoplayPreviews, setAutoplayPreviews] = useState(true);
  const [isKids, setIsKids] = useState(false);
  const [pin, setPin] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const openEditor = (p: Profile) => {
    play("modalOpen");
    setCreating(false);
    setEditing(p);
    setName(p.name);
    setAvatar(p.avatar);
    setLanguage(p.language);
    setMaturityRating(p.maturityRating);
    setAutoplayNext(p.autoplayNext);
    setAutoplayPreviews(p.autoplayPreviews);
    setIsKids(p.isKids);
    setPin(p.pin || "");
  };

  const openCreate = () => {
    play("modalOpen");
    setEditing(null);
    setCreating(true);
    setName("");
    setAvatar(PROFILE_AVATAR_OPTIONS[2].src);
    setLanguage("English");
    setMaturityRating("U/A 16+");
    setAutoplayNext(true);
    setAutoplayPreviews(true);
    setIsKids(false);
    setPin("");
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authenticated) {
      play("error");
      setNotice("Please sign in first to persist profile edits to the server.");
      return;
    }
    const payload = creating
      ? {
          action: "create",
          name: name.trim(),
          avatar,
          isKids,
          language,
          maturityRating,
          autoplayNext,
          autoplayPreviews,
          pin: pin.length === 4 ? pin : null,
        }
      : {
          action: "update",
          profileId: editing!.id,
          name: name.trim(),
          avatar,
          isKids,
          language,
          maturityRating,
          autoplayNext,
          autoplayPreviews,
          pin: pin.length === 4 ? pin : null,
        };
    const res = await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      play("success");
      setEditing(null);
      setCreating(false);
      setNotice("Profile saved.");
    } else {
      play("error");
    }
  };

  const deleteProfile = async () => {
    if (!editing || !authenticated) return;
    const res = await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", profileId: editing.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      play("listRemove");
      setEditing(null);
    }
  };

  const profiles = user?.profiles || [];

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col">
      <header className="h-[72px] px-6 md:px-12 flex items-center justify-between">
        <Link href="/browse" onClick={() => play("nav")}>
          <BrandLogo size="sm" className="h-7" />
        </Link>
        <Link
          href="/profiles"
          onClick={() => play("nav")}
          className="inline-flex items-center gap-1.5 text-sm text-[#b3b3b3] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profiles
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        {!authenticated ? (
          <div className="max-w-md text-center space-y-5 bg-[#181818] border border-white/15 rounded-xl p-8">
            <h1 className="text-2xl font-bold">Sign in to manage profiles</h1>
            <p className="text-sm text-[#b3b3b3]">
              Profile edits, PIN locks, avatars, and playback settings are saved
              directly to your account.
            </p>
            <Link
              href="/login"
              className="inline-block px-8 py-3 rounded bg-[#E50914] hover:bg-[#c11119] font-semibold"
            >
              Sign In
            </Link>
          </div>
        ) : editing || creating ? (
          <form
            onSubmit={saveProfile}
            className="w-full max-w-[660px] space-y-6"
          >
            <h1 className="text-4xl font-medium border-b border-white/15 pb-4">
              {creating ? "Add Profile" : "Edit Profile"}
            </h1>

            {notice && (
              <div className="p-3 rounded bg-white/10 text-sm text-[#46d369]">
                {notice}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-6">
              <div className="shrink-0">
                <img
                  src={avatar}
                  alt={name || "Avatar"}
                  className="w-28 h-28 rounded-md object-cover object-top border border-white/25"
                />
              </div>

              <div className="flex-1 space-y-4">
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Profile Name"
                  className="w-full h-11 px-4 bg-[#444]/60 border border-white/20 rounded text-white text-lg focus:outline-none focus:ring-2 focus:ring-white"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#b3b3b3] mb-1">
                      Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full h-10 px-3 bg-black border border-white/30 rounded text-sm"
                    >
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Punjabi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#b3b3b3] mb-1">
                      Maturity Rating
                    </label>
                    <select
                      value={maturityRating}
                      onChange={(e) =>
                        setMaturityRating(
                          e.target.value as Profile["maturityRating"]
                        )
                      }
                      className="w-full h-10 px-3 bg-black border border-white/30 rounded text-sm"
                    >
                      <option value="U">U (All Ages)</option>
                      <option value="U/A 7+">U/A 7+</option>
                      <option value="U/A 13+">U/A 13+</option>
                      <option value="U/A 16+">U/A 16+</option>
                      <option value="A">A</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-1 text-sm">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoplayNext}
                      onChange={(e) => setAutoplayNext(e.target.checked)}
                      className="w-4 h-4 accent-white"
                    />
                    Autoplay next episode in a series
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoplayPreviews}
                      onChange={(e) => setAutoplayPreviews(e.target.checked)}
                      className="w-4 h-4 accent-white"
                    />
                    Autoplay hero previews while browsing
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isKids}
                      onChange={(e) => setIsKids(e.target.checked)}
                      className="w-4 h-4 accent-white"
                    />
                    Kids / Vibes Only safe filter
                  </label>
                </div>

                <div>
                  <label className="block text-xs text-[#b3b3b3] mb-1">
                    Optional 4-Digit Profile Lock PIN (leave blank for none)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="e.g. 0401"
                    className="w-36 h-10 px-3 bg-black border border-white/30 rounded text-sm tracking-widest"
                  />
                </div>
              </div>
            </div>

            {/* Avatar Picker from real @kalpana_0401_ media */}
            <div className="border-t border-white/15 pt-5">
              <p className="text-sm font-semibold mb-3">
                Choose Avatar from @kalpana_0401_
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {PROFILE_AVATAR_OPTIONS.map((opt) => {
                  const selected = avatar === opt.src;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAvatar(opt.src);
                        play("click");
                      }}
                      title={opt.label}
                      className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all ${
                        selected
                          ? "border-white scale-105"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={opt.src}
                        alt={opt.label}
                        className="w-full h-full object-cover object-top"
                      />
                      {selected && (
                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white text-black flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-white/15 pt-6">
              <button
                type="submit"
                className="px-7 py-2.5 bg-white text-black hover:bg-[#E50914] hover:text-white font-semibold tracking-wide transition-colors"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  play("modalClose");
                  setEditing(null);
                  setCreating(false);
                }}
                className="px-7 py-2.5 border border-[#808080] text-[#808080] hover:border-white hover:text-white tracking-wide transition-colors"
              >
                Cancel
              </button>
              {!creating && profiles.length > 1 && (
                <button
                  type="button"
                  onClick={deleteProfile}
                  className="ml-auto inline-flex items-center gap-1.5 px-5 py-2.5 border border-[#E50914]/60 text-[#ff6b72] hover:bg-[#E50914] hover:text-white transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Profile
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="text-center">
            <h1 className="text-[32px] sm:text-[48px] font-medium mb-10">
              Manage Profiles:
            </h1>

            <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-8 mb-12">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openEditor(p)}
                  className="group flex flex-col items-center gap-3 w-[124px] sm:w-[156px]"
                >
                  <div className="relative w-[124px] h-[124px] sm:w-[156px] sm:h-[156px] rounded-md overflow-hidden border-[3px] border-transparent group-hover:border-white transition-all">
                    <img
                      src={p.avatar}
                      alt={p.name}
                      className="w-full h-full object-cover object-top brightness-50 group-hover:brightness-75 transition-all"
                    />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full border-2 border-white flex items-center justify-center bg-black/40">
                        <Pencil className="w-5 h-5 text-white" />
                      </span>
                    </span>
                  </div>
                  <span className="text-base sm:text-lg text-[#b3b3b3] group-hover:text-white">
                    {p.name}
                  </span>
                </button>
              ))}

              {profiles.length < 6 && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="group flex flex-col items-center gap-3 w-[124px] sm:w-[156px]"
                >
                  <div className="w-[124px] h-[124px] sm:w-[156px] sm:h-[156px] rounded-md flex items-center justify-center border-2 border-dashed border-[#555] group-hover:border-white text-[#808080] group-hover:text-white transition-all">
                    <Plus className="w-14 h-14" />
                  </div>
                  <span className="text-base sm:text-lg text-[#808080] group-hover:text-white">
                    Add Profile
                  </span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                play("click");
                router.push("/profiles");
              }}
              className="px-9 py-2.5 bg-white text-black hover:bg-[#E50914] hover:text-white font-semibold tracking-wider uppercase transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
