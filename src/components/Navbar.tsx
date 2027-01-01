"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Bell,
  ChevronDown,
  Volume2,
  VolumeX,
  Pencil,
  User,
  HelpCircle,
  LogOut,
  X,
  Sliders,
  Music,
  Upload,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAudio } from "@/components/AudioProvider";
import { useApp } from "@/components/AppProvider";
import { NOTIFICATIONS, SOUNDTRACK_PLAYLIST, STORY_CATALOG } from "@/data/catalog";

const NAV_LINKS = [
  { label: "Home", href: "/browse" },
  { label: "TV Shows", href: "/browse/tv-shows" },
  { label: "Movies", href: "/browse/movies" },
  { label: "New & Popular", href: "/browse/new" },
  { label: "My List", href: "/my-list" },
  { label: "Browse by Mood", href: "/browse/languages" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    play,
    prefs,
    toggleMute,
    setMasterVolume,
    bgmEnabled,
    bgmTrackIndex,
    toggleBgm,
    setBgmTrackIndex,
    customTracks,
    activeCustomTrackIndex,
    addCustomTracks,
    selectCustomTrack,
    nextCustomTrack,
    prevCustomTrack,
  } = useAudio();
  const {
    user,
    activeProfile,
    authenticated,
    logout,
    markNotificationsRead,
    openDetailsModal,
  } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const unreadCount = NOTIFICATIONS.filter(
    (n) => !activeProfile.notificationsRead.includes(n.id)
  ).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const suggestions = query.trim()
    ? STORY_CATALOG.filter((item) => {
        const q = query.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.tagline.toLowerCase().includes(q) ||
          item.genres.some((g) => g.toLowerCase().includes(q)) ||
          item.tags.some((t) => t.toLowerCase().includes(q))
        );
      }).slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    play("nav");
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
  };

  const closeAllMenus = () => {
    setNotifOpen(false);
    setProfileOpen(false);
    setAudioOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[68px] transition-all duration-300 ${
        scrolled
          ? "bg-[#141414]/98 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.65)]"
          : "bg-gradient-to-b from-black/85 via-black/45 to-transparent"
      }`}
    >
      <div className="h-full max-w-[1680px] mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between gap-4">
        {/* Left: Logo + Nav Links */}
        <div className="flex items-center gap-6 lg:gap-10 min-w-0">
          <Link
            href="/browse"
            onClick={() => play("nav")}
            className="shrink-0 focus:outline-none"
            aria-label="KALPANAFLIX Home"
          >
            <BrandLogo size="sm" className="h-6 sm:h-7" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/browse"
                  ? pathname === "/browse"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => play("hover")}
                  onClick={() => play("nav")}
                  className={`text-[14px] whitespace-nowrap transition-colors ${
                    active
                      ? "font-bold text-white"
                      : "font-normal text-[#e5e5e5]/85 hover:text-[#b3b3b3]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile/Tablet Browse Dropdown */}
          <div className="relative lg:hidden">
            <button
              type="button"
              onClick={() => {
                play(mobileMenuOpen ? "menuClose" : "menuOpen");
                setMobileMenuOpen((v) => !v);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              className="flex items-center gap-1 text-sm font-semibold text-white"
            >
              Browse
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {mobileMenuOpen && (
              <div className="absolute left-0 top-11 w-56 bg-[#141414]/98 border border-white/15 border-t-2 border-t-white shadow-2xl rounded-b py-2 z-50">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      play("nav");
                      setMobileMenuOpen(false);
                    }}
                    className={`block px-5 py-2.5 text-sm text-center transition-colors ${
                      pathname === link.href
                        ? "text-white font-bold bg-white/10"
                        : "text-[#d4d4d4] hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Search, Audio, Notifications, Profile */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          {/* Search expandable input */}
          <div className="relative">
            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-black/90 border border-white/80 px-2.5 py-1.5 rounded-sm transition-all"
              >
                <Search className="w-4 h-4 text-white shrink-0 mr-2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setSearchOpen(false);
                      play("menuClose");
                    }
                  }}
                  placeholder="Titles, moods, memories"
                  className="bg-transparent text-white text-sm placeholder:text-[#999] focus:outline-none w-36 sm:w-56"
                  aria-label="Search KALPANAFLIX"
                />
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSearchOpen(false);
                    play("menuClose");
                  }}
                  aria-label="Close search"
                  className="text-[#b3b3b3] hover:text-white ml-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  setSearchOpen(true);
                  play("menuOpen");
                }}
                aria-label="Open search"
                className="text-white hover:text-[#b3b3b3] transition-colors p-1"
              >
                <Search className="w-5 h-5" />
              </button>
            )}

            {/* Instant Search Suggestions Dropdown */}
            {searchOpen && suggestions.length > 0 && (
              <div className="absolute right-0 top-11 w-72 sm:w-80 bg-[#181818]/98 border border-white/15 rounded-md shadow-2xl overflow-hidden z-50">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      play("contentSelect");
                      setSearchOpen(false);
                      openDetailsModal(item);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/10 transition-colors text-left"
                  >
                    <img
                      src={item.backdrop}
                      alt={item.title}
                      className="w-16 h-9 object-cover rounded-sm shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#b3b3b3] truncate">
                        {item.genres.slice(0, 2).join(" • ")} • {item.year}
                      </p>
                    </div>
                  </button>
                ))}
                <Link
                  href={`/search?q=${encodeURIComponent(query)}`}
                  onClick={() => {
                    play("nav");
                    setSearchOpen(false);
                  }}
                  className="block text-center text-xs font-medium py-2.5 bg-white/5 hover:bg-white/10 text-white border-t border-white/10"
                >
                  View all results for &ldquo;{query}&rdquo;
                </Link>
              </div>
            )}
          </div>

          {/* Audio Sound Control */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                const next = !audioOpen;
                closeAllMenus();
                setAudioOpen(next);
                play(next ? "menuOpen" : "menuClose");
              }}
              aria-label="Audio preferences"
              className="text-white hover:text-[#b3b3b3] transition-colors p-1 relative"
              title={prefs.muted ? "Sound muted" : "Sound enabled"}
            >
              {prefs.muted ? (
                <VolumeX className="w-5 h-5 text-[#b3b3b3]" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>
            {audioOpen && (
              <div className="absolute right-0 top-11 w-72 bg-[#181818]/98 border border-white/15 rounded-md shadow-2xl p-4 z-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Audio System</span>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className={`text-xs px-2.5 py-1 rounded font-medium transition-colors ${
                      prefs.muted
                        ? "bg-white/10 text-[#b3b3b3] hover:text-white"
                        : "bg-[#E50914] text-white"
                    }`}
                  >
                    {prefs.muted ? "Unmute" : "Sound On"}
                  </button>
                </div>

                <div>
                  <label className="block text-xs text-[#b3b3b3] mb-1.5">
                    Master Volume ({prefs.muted ? 0 : Math.round(prefs.masterVolume * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={prefs.muted ? 0 : prefs.masterVolume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val > 0 && prefs.muted) toggleMute();
                      setMasterVolume(val);
                    }}
                    className="w-full accent-[#E50914]"
                  />
                </div>

                {/* Background Music Toggle & Vibe Picker */}
                <div className="pt-2.5 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Music className="w-3.5 h-3.5 text-[#E50914]" />
                      Background Music
                    </span>
                    <button
                      type="button"
                      onClick={toggleBgm}
                      className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                        bgmEnabled && !prefs.muted
                          ? "bg-[#46d369]/20 text-[#46d369]"
                          : "bg-white/10 text-[#b3b3b3]"
                      }`}
                    >
                      {bgmEnabled && !prefs.muted ? "Playing" : "Paused"}
                    </button>
                  </div>
                  {customTracks.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={prevCustomTrack}
                          aria-label="Previous song"
                          className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white"
                        >
                          <SkipBack className="w-3.5 h-3.5" />
                        </button>
                        <select
                          aria-label="Select uploaded song"
                          value={activeCustomTrackIndex}
                          onChange={(e) => selectCustomTrack(Number(e.target.value))}
                          className="flex-1 min-w-0 bg-black border border-white/25 rounded px-2 py-1.5 text-xs text-white focus:outline-none"
                        >
                          {customTracks.map((t, i) => (
                            <option key={t.id} value={i}>
                              {t.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={nextCustomTrack}
                          aria-label="Next song"
                          className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <select
                      aria-label="Background music track"
                      value={bgmTrackIndex}
                      onChange={(e) => setBgmTrackIndex(Number(e.target.value))}
                      className="w-full bg-black border border-white/25 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    >
                      {SOUNDTRACK_PLAYLIST.map((t, i) => (
                        <option key={t.title} value={i}>
                          {t.title} — {t.artist} ({t.vibe === "bollywood" ? "Bollywood" : t.vibe === "bts" ? "BTS" : "English Love"})
                        </option>
                      ))}
                    </select>
                  )}

                  <label className="flex items-center justify-center gap-1.5 w-full py-1.5 px-2.5 rounded border border-dashed border-white/25 hover:border-white/60 text-[11px] text-[#d4d4d4] hover:text-white cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Add Your Own MP3 Songs
                    <input
                      type="file"
                      accept="audio/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          addCustomTracks(e.target.files);
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => play("profileSelect", true)}
                    className="text-xs px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded text-white transition-colors"
                  >
                    Test Tu-Dum
                  </button>
                  <Link
                    href="/account#audio"
                    onClick={() => {
                      play("nav");
                      setAudioOpen(false);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#b3b3b3] hover:text-white"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    Mixer
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                const next = !notifOpen;
                closeAllMenus();
                setNotifOpen(next);
                play(next ? "notification" : "menuClose");
                if (next && unreadCount > 0) {
                  markNotificationsRead(NOTIFICATIONS.map((n) => n.id));
                }
              }}
              aria-label="Notifications"
              className="text-white hover:text-[#b3b3b3] transition-colors p-1 relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E50914] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-11 w-80 sm:w-96 bg-[#141414]/98 border border-white/15 border-t-2 border-t-white rounded-b shadow-2xl overflow-hidden z-50">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <span className="text-sm font-semibold">Notifications</span>
                  <Link
                    href="/notifications"
                    onClick={() => {
                      play("nav");
                      setNotifOpen(false);
                    }}
                    className="text-xs text-[#b3b3b3] hover:text-white"
                  >
                    See all
                  </Link>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-white/10">
                  {NOTIFICATIONS.slice(0, 4).map((n) => (
                    <Link
                      key={n.id}
                      href={`/title/${n.targetTitleId}`}
                      onClick={() => {
                        play("contentSelect");
                        setNotifOpen(false);
                      }}
                      className="flex items-start gap-3 p-3.5 hover:bg-white/10 transition-colors"
                    >
                      <img
                        src={n.image}
                        alt={n.title}
                        className="w-24 h-14 object-cover rounded shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm text-white font-medium leading-snug line-clamp-2">
                          {n.title}
                        </p>
                        <p className="text-xs text-[#b3b3b3] mt-0.5 line-clamp-1">
                          {n.subtitle}
                        </p>
                        <p className="text-[11px] text-[#808080] mt-1">
                          {n.dateLabel}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Avatar Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                const next = !profileOpen;
                closeAllMenus();
                setProfileOpen(next);
                play(next ? "menuOpen" : "menuClose");
              }}
              className="flex items-center gap-2 focus:outline-none group"
              aria-label="Profile menu"
            >
              <img
                src={activeProfile.avatar}
                alt={activeProfile.name}
                className="w-8 h-8 rounded object-cover border border-white/20 group-hover:border-white transition-colors"
              />
              <ChevronDown
                className={`w-4 h-4 text-white hidden sm:block transition-transform duration-200 ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-11 w-56 bg-[#141414]/98 border border-white/15 rounded shadow-2xl py-2 z-50">
                <div className="px-4 py-2 border-b border-white/10">
                  <p className="text-xs text-[#b3b3b3]">Active Profile</p>
                  <p className="text-sm font-semibold text-white truncate">
                    {activeProfile.name}
                  </p>
                </div>

                {user?.profiles && user.profiles.length > 1 && (
                  <div className="py-1 border-b border-white/10">
                    {user.profiles
                      .filter((p) => p.id !== activeProfile.id)
                      .slice(0, 3)
                      .map((p) => (
                        <Link
                          key={p.id}
                          href="/profiles"
                          onClick={() => {
                            play("profileSelect");
                            setProfileOpen(false);
                          }}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#e5e5e5] hover:bg-white/10"
                        >
                          <img
                            src={p.avatar}
                            alt={p.name}
                            className="w-7 h-7 rounded object-cover"
                          />
                          <span className="truncate">{p.name}</span>
                        </Link>
                      ))}
                  </div>
                )}

                <div className="py-1">
                  <Link
                    href="/profiles"
                    onClick={() => {
                      play("nav");
                      setProfileOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-[#e5e5e5] hover:bg-white/10"
                  >
                    <User className="w-4 h-4 text-[#b3b3b3]" />
                    Switch Profiles
                  </Link>
                  <Link
                    href="/profiles/manage"
                    onClick={() => {
                      play("nav");
                      setProfileOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-[#e5e5e5] hover:bg-white/10"
                  >
                    <Pencil className="w-4 h-4 text-[#b3b3b3]" />
                    Manage Profiles
                  </Link>
                  <Link
                    href="/account"
                    onClick={() => {
                      play("nav");
                      setProfileOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-[#e5e5e5] hover:bg-white/10"
                  >
                    <Sliders className="w-4 h-4 text-[#b3b3b3]" />
                    Account Settings
                  </Link>
                  <Link
                    href="/help"
                    onClick={() => {
                      play("nav");
                      setProfileOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-[#e5e5e5] hover:bg-white/10"
                  >
                    <HelpCircle className="w-4 h-4 text-[#b3b3b3]" />
                    Help Centre
                  </Link>
                </div>

                <div className="border-t border-white/10 pt-1">
                  {authenticated ? (
                    <button
                      type="button"
                      onClick={async () => {
                        setProfileOpen(false);
                        await logout();
                        router.push("/");
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-white hover:bg-white/10"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out of KALPANAFLIX
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => {
                        play("nav");
                        setProfileOpen(false);
                      }}
                      className="block text-center px-4 py-2.5 text-sm font-semibold text-[#E50914] hover:bg-white/10"
                    >
                      Sign In
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
