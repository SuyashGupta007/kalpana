"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  CreditCard,
  Shield,
  Volume2,
  VolumeX,
  RotateCcw,
  Check,
  Database,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";
import { getPlanById } from "@/lib/plans";
import type { SoundCategory, SoundEvent } from "@/lib/audio-manager";

const SOUND_CATEGORIES: {
  id: SoundCategory;
  label: string;
  desc: string;
  sample: SoundEvent;
}[] = [
  { id: "ui", label: "UI Clicks & Lists", desc: "Buttons, toggles, My List add/remove", sample: "click" },
  { id: "navigation", label: "Navigation & Transitions", desc: "Header links, page transitions", sample: "nav" },
  { id: "hover", label: "Card Hover Feedback", desc: "Subtle throttled card hover pulses", sample: "hover" },
  { id: "modal", label: "Menus & Modals", desc: "Dropdowns, FAQ, detail modal sweeps", sample: "modalOpen" },
  { id: "playback", label: "Player Controls", desc: "Play, pause, resume cues", sample: "play" },
  { id: "notification", label: "Notifications & Alerts", desc: "Reminders, errors, confirmations", sample: "notification" },
  { id: "ambient", label: "Profile & Startup Chimes", desc: "Original KALPANAFLIX signature tones", sample: "profileSelect" },
];

export default function AccountPage() {
  const router = useRouter();
  const { user, authenticated, persistence, setUser, logout } = useApp();
  const {
    prefs,
    play,
    toggleMute,
    setMasterVolume,
    setCategory,
    resetPreferences,
  } = useAudio();

  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const plan = getPlanById(user?.planId || "premium");

  const saveAudioToServer = async () => {
    play("success");
    if (!authenticated) {
      setStatusMsg("Audio preferences saved locally in this browser.");
      return;
    }
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audioPreferences: prefs }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setStatusMsg("Audio preferences synced to your account.");
    }
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!authenticated) {
      setErrorMsg("Please sign in to update account security settings.");
      return;
    }
    const payload: Record<string, string> = {};
    if (email && email !== user?.email) payload.email = email;
    if (phone !== user?.phone) payload.phone = phone;
    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      play("error");
      setErrorMsg(data.error || "Could not update account.");
      return;
    }
    play("success");
    setUser(data.user);
    setCurrentPassword("");
    setNewPassword("");
    setStatusMsg("Account details updated.");
  };

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/account", { method: "DELETE" });
    if (res.ok) {
      play("listRemove");
      await logout();
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[1060px] mx-auto px-4 sm:px-6 md:px-10 pt-28 pb-20 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">Account</h1>
            <p className="text-sm text-[#b3b3b3] mt-1">
              Member since {user?.memberSince || "July 2025"}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#d4d4d4]">
            <Database className="w-3.5 h-3.5 text-[#46d369]" />
            Storage: {persistence === "mongodb" ? "MongoDB Connected" : "Local JSON Persistence"}
          </span>
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-lg bg-[#46d369]/15 border border-[#46d369]/40 text-sm text-[#a6f4c5] flex items-center gap-2">
            <Check className="w-4 h-4" />
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-lg bg-[#e87c03]/15 border border-[#e87c03]/50 text-sm text-[#ffd5a6]">
            {errorMsg}
          </div>
        )}

        {/* Quick Nav Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/account/membership"
            onClick={() => play("nav")}
            className="bg-[#1b1b1b] hover:bg-[#242424] border border-white/10 rounded-xl p-5 flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <CreditCard className="w-6 h-6 text-[#E50914]" />
              <div>
                <p className="font-bold">{plan.name} Plan</p>
                <p className="text-xs text-[#b3b3b3]">
                  ₹{plan.monthlyPriceInr}/mo · {plan.resolution}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#808080]" />
          </Link>
          <Link
            href="/profiles/manage"
            onClick={() => play("nav")}
            className="bg-[#1b1b1b] hover:bg-[#242424] border border-white/10 rounded-xl p-5 flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <User className="w-6 h-6 text-[#38bdf8]" />
              <div>
                <p className="font-bold">Manage Profiles</p>
                <p className="text-xs text-[#b3b3b3]">
                  {user?.profiles?.length || 4} profiles configured
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#808080]" />
          </Link>
          <a
            href="#audio"
            onClick={() => play("nav")}
            className="bg-[#1b1b1b] hover:bg-[#242424] border border-white/10 rounded-xl p-5 flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <Volume2 className="w-6 h-6 text-[#46d369]" />
              <div>
                <p className="font-bold">Audio Mixer</p>
                <p className="text-xs text-[#b3b3b3]">
                  {prefs.muted ? "Muted" : `${Math.round(prefs.masterVolume * 100)}% Master SFX`}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#808080]" />
          </a>
        </div>

        {/* Audio Interaction Preferences (Central AudioManager) */}
        <section
          id="audio"
          className="bg-[#181818] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2.5">
                {prefs.muted ? (
                  <VolumeX className="w-6 h-6 text-[#b3b3b3]" />
                ) : (
                  <Volume2 className="w-6 h-6 text-[#E50914]" />
                )}
                Sound &amp; Audio Experience
              </h2>
              <p className="text-sm text-[#b3b3b3] mt-1">
                Original Web Audio API synthesized feedback — zero copyrighted audio recordings.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleMute}
                className={`px-4 py-2 rounded text-sm font-semibold transition-colors ${
                  prefs.muted
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-[#E50914] text-white hover:bg-[#c11119]"
                }`}
              >
                {prefs.muted ? "Unmute All" : "Mute All"}
              </button>
              <button
                type="button"
                onClick={resetPreferences}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-white/25 hover:border-white text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>

          {/* Master Volume Slider */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-semibold">Master SFX Volume</span>
              <span className="text-[#b3b3b3]">
                {Math.round(prefs.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={prefs.masterVolume}
              onChange={(e) => setMasterVolume(Number(e.target.value))}
              className="w-full accent-[#E50914]"
            />
          </div>

          {/* Category Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SOUND_CATEGORIES.map((cat) => {
              const state = prefs.categories[cat.id];
              return (
                <div
                  key={cat.id}
                  className="bg-[#111] border border-white/10 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {cat.label}
                      </p>
                      <p className="text-xs text-[#808080]">{cat.desc}</p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={state.enabled}
                        onChange={(e) =>
                          setCategory(cat.id, { enabled: e.target.checked })
                        }
                        className="accent-[#E50914] w-4 h-4"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      disabled={!state.enabled}
                      value={state.volume}
                      onChange={(e) =>
                        setCategory(cat.id, { volume: Number(e.target.value) })
                      }
                      className="flex-1 accent-[#E50914] disabled:opacity-40"
                    />
                    <button
                      type="button"
                      onClick={() => play(cat.sample, true)}
                      className="text-xs px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white shrink-0"
                    >
                      Test
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={saveAudioToServer}
              className="px-6 py-2.5 rounded bg-white text-black font-semibold text-sm hover:bg-white/85"
            >
              Save Audio Preferences
            </button>
          </div>
        </section>

        {/* Security & Profile Settings */}
        <section className="bg-[#181818] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-[#38bdf8]" />
            Security &amp; Login Details
          </h2>

          {!authenticated ? (
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111] p-5 rounded-lg border border-white/10">
              <p className="text-sm text-[#b3b3b3]">
                Sign in to update your email, phone number, password, or membership.
              </p>
              <Link
                href="/login"
                className="px-5 py-2 rounded bg-[#E50914] text-white text-sm font-semibold"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSaveSecurity} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#b3b3b3] mb-1">
                    Account Email
                  </label>
                  <input
                    type="email"
                    value={email || user?.email || ""}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-4 rounded bg-[#111] border border-white/25 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#b3b3b3] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone || user?.phone || ""}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full h-11 px-4 rounded bg-[#111] border border-white/25 text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="block text-xs text-[#b3b3b3] mb-1">
                    Current Password (required to change)
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-4 rounded bg-[#111] border border-white/25 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#b3b3b3] mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="6+ characters"
                    className="w-full h-11 px-4 rounded bg-[#111] border border-white/25 text-white text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded bg-white text-black font-semibold text-sm hover:bg-white/85"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    play("modalOpen");
                    setConfirmDelete(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-[#ff6b72] hover:underline"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </button>
              </div>
            </form>
          )}
        </section>
      </main>

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-[#181818] border border-white/20 rounded-xl p-7 space-y-4"
          >
            <h3 className="text-xl font-bold">Delete your account?</h3>
            <p className="text-sm text-[#b3b3b3]">
              This will permanently remove your profiles, My List, and watch progress from the database.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-5 py-2 rounded border border-white/30 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="px-5 py-2 rounded bg-[#E50914] text-white font-semibold text-sm"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer variant="browse" />
    </div>
  );
}
