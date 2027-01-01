"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  SkipBack,
  SkipForward,
  Subtitles,
  Settings,
  ListVideo,
  Keyboard,
  ExternalLink,
  AlertTriangle,
  X,
  Music,
} from "lucide-react";
import {
  STORY_CATALOG,
  SOUNDTRACK_PLAYLIST,
  getStoryById,
  getStorySoundtrack,
} from "@/data/catalog";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";
import { audioManager } from "@/lib/audio-manager";

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function WatchPlayerContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { activeProfile, saveProgress } = useApp();
  const {
    play: playSfx,
    customTracks,
    activeCustomTrackIndex,
    selectCustomTrack,
    setWatchOverride,
  } = useAudio();

  const item = getStoryById(params.id || "") || STORY_CATALOG[0];
  const epParam = searchParams.get("ep");

  const initialEpIndex = useMemo(() => {
    if (!epParam) return 0;
    const idx = item.episodes.findIndex((e) => e.id === epParam);
    return idx >= 0 ? idx : 0;
  }, [item.episodes, epParam]);

  const [epIndex, setEpIndex] = useState(initialEpIndex);
  const [playing, setPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [quality, setQuality] = useState<"Auto" | "1080p HD" | "720p" | "480p">("Auto");
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [subtitleLang, setSubtitleLang] = useState("English");
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);
  const [ripple, setRipple] = useState<"play" | "pause" | "back" | "fwd" | null>(null);
  const [trackIndex, setTrackIndex] = useState(() => {
    const def = getStorySoundtrack(item.id);
    const idx = SOUNDTRACK_PLAYLIST.findIndex((t) => t.title === def.title);
    return idx >= 0 ? idx : 0;
  });
  const activeTrack = SOUNDTRACK_PLAYLIST[trackIndex] ?? SOUNDTRACK_PLAYLIST[0];

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<number | null>(null);

  const episode = item.episodes[epIndex] ?? item.episodes[0];
  const hasNext = epIndex < item.episodes.length - 1;
  const hasPrev = epIndex > 0;
  const duration = episode.durationSec || 30;
  const isVideo = episode.mediaType === "video" && !videoError;

  const flashRipple = (kind: "play" | "pause" | "back" | "fwd") => {
    setRipple(kind);
    window.setTimeout(() => setRipple(null), 500);
  };

  const resetHideTimer = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (playing && !drawerOpen && !settingsOpen && !shortcutsOpen) {
      hideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, 3200);
    }
  }, [playing, drawerOpen, settingsOpen, shortcutsOpen]);

  useEffect(() => {
    setEpIndex(initialEpIndex);
    setCurrentTime(0);
    setVideoError(false);
    setNextCountdown(null);
  }, [item.id, initialEpIndex]);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [resetHideTimer]);

  // Slideshow / story timeline ticker when playing photo-story chapters
  useEffect(() => {
    if (isVideo || !playing || nextCountdown !== null) return;
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1 * playbackRate;
        if (next >= duration) {
          if (hasNext && activeProfile.autoplayNext) {
            setNextCountdown(5);
            return duration;
          }
          setPlaying(false);
          return duration;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [isVideo, playing, playbackRate, duration, hasNext, activeProfile.autoplayNext, nextCountdown]);

  // Auto-play next episode countdown
  useEffect(() => {
    if (nextCountdown === null) return;
    if (nextCountdown <= 0) {
      goToEpisode(epIndex + 1);
      return;
    }
    const id = window.setTimeout(() => setNextCountdown((c) => (c ?? 1) - 1), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextCountdown]);

  // Sync HTML5 video element if playing native mp4, or real audio song / ambient score for photo chapters
  useEffect(() => {
    const v = videoRef.current;
    if (isVideo && v) {
      audioManager.stopAmbientScore();
      setWatchOverride({ playing, volume, muted, isVideo: true });
      v.playbackRate = playbackRate;
      v.volume = muted ? 0 : volume;
      v.muted = muted;
      if (playing) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
      return;
    }

    setWatchOverride({ playing, volume, muted, isVideo: false });

    if (customTracks.length === 0) {
      if (playing && !muted && volume > 0) {
        audioManager.startAmbientScore(volume, activeTrack.vibe);
      } else {
        audioManager.stopAmbientScore();
      }
    } else {
      audioManager.stopAmbientScore();
    }
  }, [
    playing,
    playbackRate,
    volume,
    muted,
    isVideo,
    activeTrack.vibe,
    customTracks.length,
    setWatchOverride,
  ]);

  useEffect(() => {
    return () => {
      setWatchOverride(null);
      audioManager.stopAmbientScore();
    };
  }, [setWatchOverride]);

  // Persist watch progress periodically
  useEffect(() => {
    const id = window.setInterval(() => {
      if (currentTime > 1) {
        saveProgress(item.id, Math.round(currentTime), duration, episode.id);
      }
    }, 8000);
    return () => window.clearInterval(id);
  }, [currentTime, duration, episode.id, item.id, saveProgress]);

  const togglePlay = useCallback(() => {
    setPlaying((p) => {
      const next = !p;
      playSfx(next ? "play" : "pause");
      flashRipple(next ? "play" : "pause");
      return next;
    });
  }, [playSfx]);

  const seekTo = useCallback(
    (time: number) => {
      const clamped = Math.max(0, Math.min(duration, time));
      setCurrentTime(clamped);
      setNextCountdown(null);
      if (videoRef.current && isVideo) {
        videoRef.current.currentTime = clamped;
      }
    },
    [duration, isVideo]
  );

  const skip = useCallback(
    (delta: number) => {
      playSfx("click");
      flashRipple(delta < 0 ? "back" : "fwd");
      seekTo(currentTime + delta);
    },
    [currentTime, playSfx, seekTo]
  );

  const goToEpisode = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= item.episodes.length) return;
      playSfx("transition");
      setEpIndex(idx);
      setCurrentTime(0);
      setNextCountdown(null);
      setPlaying(true);
      setDrawerOpen(false);
    },
    [item.episodes.length, playSfx]
  );

  const toggleFullscreen = useCallback(async () => {
    playSfx("click");
    try {
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen();
        setFullscreen(true);
      } else {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      // ignore
    }
  }, [playSfx]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) return;
      resetHideTimer();
      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlay();
          break;
        case "arrowleft":
          e.preventDefault();
          skip(-10);
          break;
        case "arrowright":
          e.preventDefault();
          skip(10);
          break;
        case "arrowup":
          e.preventDefault();
          setMuted(false);
          setVolume((v) => Math.min(1, Number((v + 0.1).toFixed(2))));
          break;
        case "arrowdown":
          e.preventDefault();
          setVolume((v) => Math.max(0, Number((v - 0.1).toFixed(2))));
          break;
        case "m":
          setMuted((m) => !m);
          playSfx("click");
          break;
        case "f":
          toggleFullscreen();
          break;
        case "c":
          setSubtitlesOn((s) => !s);
          playSfx("click");
          break;
        case "n":
          if (hasNext) goToEpisode(epIndex + 1);
          break;
        case "?":
          setShortcutsOpen((v) => !v);
          break;
        case "escape":
          if (drawerOpen) setDrawerOpen(false);
          else if (settingsOpen) setSettingsOpen(false);
          else if (shortcutsOpen) setShortcutsOpen(false);
          else {
            saveProgress(item.id, Math.round(currentTime), duration, episode.id);
            router.push("/browse");
          }
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    resetHideTimer,
    togglePlay,
    skip,
    toggleFullscreen,
    hasNext,
    epIndex,
    goToEpisode,
    drawerOpen,
    settingsOpen,
    shortcutsOpen,
    playSfx,
    router,
    saveProgress,
    item.id,
    currentTime,
    duration,
    episode.id,
  ]);

  // Active romantic subtitle line for every story & chapter
  const activeSubtitle = useMemo(() => {
    if (!subtitlesOn) return null;
    if (episode.subtitles && episode.subtitles.length > 0) {
      const matched = episode.subtitles.find(
        (s) => currentTime >= s.time && currentTime <= s.end
      )?.text;
      if (matched) return matched;
    }

    const romanticLines = [
      `${item.title} — ${episode.title}`,
      "Some moments don't just pass by — they stay in the heart forever.",
      "Every glance, every smile, feels like a scene from our favorite love story.",
      "In a world full of noise, your presence is my favorite quiet melody.",
      "Under golden skies and late-night stars, every memory shines brighter with you.",
      episode.description || "Forever isn't long enough when the story feels this real.",
    ];

    const slotSec = Math.max(4, duration / romanticLines.length);
    const idx = Math.min(
      romanticLines.length - 1,
      Math.floor(currentTime / slotSec)
    );
    return romanticLines[idx];
  }, [subtitlesOn, episode, currentTime, duration, item.title]);

  const progressPct = Math.min(100, (currentTime / duration) * 100);

  return (
    <div
      ref={containerRef}
      onMouseMove={resetHideTimer}
      onClick={resetHideTimer}
      className="fixed inset-0 bg-black text-white select-none overflow-hidden flex flex-col justify-between"
    >
      {/* Media Surface */}
      <div className="absolute inset-0 bg-black flex items-center justify-center">
        {isVideo ? (
          <video
            ref={videoRef}
            src={episode.mediaUrl}
            poster={episode.thumbnail}
            className="w-full h-full object-contain"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onWaiting={() => setBuffering(true)}
            onCanPlay={() => setBuffering(false)}
            onError={() => setVideoError(true)}
            onEnded={() => {
              if (hasNext && activeProfile.autoplayNext) setNextCountdown(5);
              else setPlaying(false);
            }}
          />
        ) : (
          <div className="relative w-full h-full overflow-hidden">
            <img
              key={episode.id}
              src={episode.mediaUrl}
              alt={episode.title}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                playing ? "animate-ken-burns" : "scale-105"
              }`}
              style={{
                filter:
                  quality === "480p"
                    ? "blur(0.4px)"
                    : "contrast(1.03) saturate(1.05)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60" />
          </div>
        )}
      </div>

      {/* Tap zones for click-to-play & double-click skip */}
      <div className="absolute inset-0 z-10 flex">
        <button
          type="button"
          onDoubleClick={() => skip(-10)}
          onClick={togglePlay}
          className="w-1/4 h-full bg-transparent cursor-pointer focus:outline-none"
          aria-label="Skip back zone"
        />
        <button
          type="button"
          onClick={togglePlay}
          className="flex-1 h-full bg-transparent cursor-pointer focus:outline-none"
          aria-label={playing ? "Pause" : "Play"}
        />
        <button
          type="button"
          onDoubleClick={() => skip(10)}
          onClick={togglePlay}
          className="w-1/4 h-full bg-transparent cursor-pointer focus:outline-none"
          aria-label="Skip forward zone"
        />
      </div>

      {/* Buffering spinner */}
      {buffering && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-14 h-14 nf-spinner" />
        </div>
      )}

      {/* Video fallback error notice */}
      {videoError && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 bg-black/85 border border-white/20 rounded-lg px-4 py-2.5 flex items-center gap-2 text-xs text-white/90">
          <AlertTriangle className="w-4 h-4 text-[#e87c03]" />
          Native video stream unavailable — playing high-resolution story cut instead.
        </div>
      )}

      {/* Center Action Ripple */}
      {ripple && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-black/60 backdrop-blur-sm border border-white/25 flex items-center justify-center animate-ping">
            {ripple === "play" && <Play className="w-8 h-8 fill-white ml-1" />}
            {ripple === "pause" && <Pause className="w-8 h-8 fill-white" />}
            {ripple === "back" && <RotateCcw className="w-8 h-8" />}
            {ripple === "fwd" && <RotateCw className="w-8 h-8" />}
          </div>
        </div>
      )}

      {/* Subtitle Overlay */}
      {activeSubtitle && (
        <div
          className={`pointer-events-none fixed left-1/2 -translate-x-1/2 z-20 px-5 py-2 rounded bg-black/70 text-center max-w-[82vw] text-sm sm:text-lg md:text-xl font-medium text-white shadow-lg transition-all ${
            controlsVisible ? "bottom-32 sm:bottom-36" : "bottom-12"
          }`}
        >
          {activeSubtitle}
        </div>
      )}

      {/* Auto-Play Next Episode Overlay */}
      {nextCountdown !== null && hasNext && (
        <div className="fixed bottom-28 right-6 sm:right-12 z-40 w-[300px] sm:w-[340px] bg-[#181818]/95 border border-white/20 rounded-lg p-5 shadow-2xl">
          <p className="text-xs uppercase tracking-widest text-[#b3b3b3] mb-1">
            Next Episode in {nextCountdown}s
          </p>
          <p className="text-base font-bold text-white mb-3 truncate">
            {item.episodes[epIndex + 1].title}
          </p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => goToEpisode(epIndex + 1)}
              className="flex-1 h-10 rounded bg-white text-black font-bold text-sm hover:bg-white/85 flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-black" />
              Play Now
            </button>
            <button
              type="button"
              onClick={() => setNextCountdown(null)}
              className="px-4 h-10 rounded border border-white/30 text-sm hover:border-white"
            >
              Stay
            </button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div
        className={`relative z-30 p-5 sm:p-8 flex items-center justify-between transition-opacity duration-300 ${
          controlsVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            playSfx("menuClose");
            saveProgress(item.id, Math.round(currentTime), duration, episode.id);
            router.back();
          }}
          className="inline-flex items-center gap-3 text-white hover:text-[#d4d4d4] transition-colors"
          aria-label="Exit player"
        >
          <ArrowLeft className="w-8 h-8" />
          <span className="hidden sm:inline text-sm font-semibold">Back to Browse</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
          {/* Built-in Song Switcher */}
          <div className="flex items-center gap-1.5 bg-black/65 backdrop-blur-md border border-white/20 rounded-full px-3 py-1 text-xs">
            <Music className="w-3.5 h-3.5 text-[#E50914] shrink-0" />
            {customTracks.length > 0 ? (
              <select
                aria-label="Select story song"
                value={activeCustomTrackIndex}
                onChange={(e) => selectCustomTrack(Number(e.target.value))}
                className="bg-transparent text-white font-medium focus:outline-none cursor-pointer max-w-[200px] sm:max-w-[260px] truncate"
              >
                {customTracks.map((t, i) => (
                  <option key={t.id} value={i} className="bg-[#181818] text-white">
                    {t.title}
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Select background music"
                value={trackIndex}
                onChange={(e) => {
                  setTrackIndex(Number(e.target.value));
                  playSfx("click");
                }}
                className="bg-transparent text-white font-medium focus:outline-none cursor-pointer max-w-[200px] sm:max-w-[250px] truncate"
              >
                {SOUNDTRACK_PLAYLIST.map((t, i) => (
                  <option key={t.title} value={i} className="bg-[#181818] text-white">
                    {t.title} — {t.artist} ({t.vibe === "bollywood" ? "Bollywood" : t.vibe === "bts" ? "BTS" : "English Love"})
                  </option>
                ))}
              </select>
            )}
          </div>

          {episode.permalink && (
            <a
              href={episode.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs bg-black/55 hover:bg-black/80 border border-white/25 px-3 py-1.5 rounded-full"
            >
              Original Reel
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            aria-label="Keyboard shortcuts"
            className="w-9 h-9 rounded-full bg-black/50 hover:bg-white/15 border border-white/20 flex items-center justify-center"
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Controls Chrome */}
      <div
        className={`relative z-30 px-5 sm:px-10 pb-6 pt-12 bg-gradient-to-t from-black/95 via-black/60 to-transparent transition-opacity duration-300 ${
          controlsVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Interactive Timeline Scrubber */}
        <div
          className="relative group/bar py-3 cursor-pointer"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            seekTo(ratio * duration);
            playSfx("click");
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
            setHoverX(x);
            setHoverTime((x / rect.width) * duration);
          }}
          onMouseLeave={() => setHoverTime(null)}
        >
          {hoverTime !== null && (
            <div
              className="absolute -top-24 -translate-x-1/2 pointer-events-none flex flex-col items-center gap-1"
              style={{ left: hoverX }}
            >
              <img
                src={episode.thumbnail}
                alt=""
                className="w-28 h-16 object-cover rounded border border-white/60 shadow-lg"
              />
              <span className="text-[11px] font-semibold bg-black/85 px-2 py-0.5 rounded">
                {formatTime(hoverTime)}
              </span>
            </div>
          )}
          <div className="w-full h-1.5 group-hover/bar:h-2 transition-all bg-white/30 rounded-full relative">
            <div
              className="h-full bg-[#E50914] rounded-full relative"
              style={{ width: `${progressPct}%` }}
            >
              <span className="w-4 h-4 rounded-full bg-[#E50914] shadow absolute -right-2 top-1/2 -translate-y-1/2 scale-100 group-hover/bar:scale-125 transition-transform" />
            </div>
          </div>
          <div className="flex justify-between text-xs text-[#d4d4d4] mt-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Control Buttons Row */}
        <div className="flex items-center justify-between gap-4 mt-1">
          {/* Left Controls */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause" : "Play"}
              className="hover:scale-110 transition-transform"
            >
              {playing ? (
                <Pause className="w-7 h-7 sm:w-8 sm:h-8 fill-white" />
              ) : (
                <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => skip(-10)}
              aria-label="Skip back 10 seconds"
              className="hover:scale-110 transition-transform hidden sm:block"
              title="Back 10s (←)"
            >
              <RotateCcw className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() => skip(10)}
              aria-label="Skip forward 10 seconds"
              className="hover:scale-110 transition-transform hidden sm:block"
              title="Forward 10s (→)"
            >
              <RotateCw className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2 group/vol">
              <button
                type="button"
                onClick={() => {
                  setMuted((m) => !m);
                  playSfx("click");
                }}
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted || volume === 0 ? (
                  <VolumeX className="w-6 h-6" />
                ) : (
                  <Volume2 className="w-6 h-6" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setMuted(false);
                  setVolume(Number(e.target.value));
                }}
                aria-label="Volume"
                className="w-16 sm:w-24 accent-[#E50914]"
              />
            </div>
          </div>

          {/* Center Title Info */}
          <div className="hidden md:block text-center min-w-0">
            <p className="text-sm font-bold truncate">
              {item.title}{" "}
              <span className="font-normal text-[#b3b3b3]">
                — Ep {episode.number}: {episode.title}
              </span>
            </p>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3 sm:gap-5">
            {hasPrev && (
              <button
                type="button"
                onClick={() => goToEpisode(epIndex - 1)}
                aria-label="Previous episode"
                title="Previous episode"
                className="hover:scale-110 transition-transform hidden sm:block"
              >
                <SkipBack className="w-6 h-6" />
              </button>
            )}
            {hasNext && (
              <button
                type="button"
                onClick={() => goToEpisode(epIndex + 1)}
                aria-label="Next episode"
                title="Next episode (N)"
                className="hover:scale-110 transition-transform"
              >
                <SkipForward className="w-6 h-6" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setDrawerOpen((v) => !v);
                setSettingsOpen(false);
                playSfx("menuOpen");
              }}
              aria-label="Episodes drawer"
              title="Episodes"
              className="hover:scale-110 transition-transform"
            >
              <ListVideo className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSubtitlesOn((s) => !s);
                playSfx("click");
              }}
              aria-label="Toggle subtitles"
              title={`Subtitles ${subtitlesOn ? "On" : "Off"} (C)`}
              className={subtitlesOn ? "text-[#E50914]" : "text-white"}
            >
              <Subtitles className="w-6 h-6" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen((v) => !v);
                  setDrawerOpen(false);
                  playSfx("click");
                }}
                aria-label="Playback settings"
                title="Speed & Quality"
                className="hover:scale-110 transition-transform"
              >
                <Settings className="w-6 h-6" />
              </button>
              {settingsOpen && (
                <div className="absolute right-0 bottom-12 w-60 bg-[#181818]/98 border border-white/20 rounded-lg p-4 shadow-2xl space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#b3b3b3] uppercase mb-2">
                      Playback Speed
                    </p>
                    <div className="grid grid-cols-5 gap-1">
                      {[0.5, 0.75, 1, 1.5, 2].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            setPlaybackRate(r);
                            playSfx("click");
                          }}
                          className={`py-1 rounded text-xs font-semibold ${
                            playbackRate === r
                              ? "bg-[#E50914] text-white"
                              : "bg-white/10 text-white/80 hover:bg-white/20"
                          }`}
                        >
                          {r}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#b3b3b3] uppercase mb-2">
                      Quality
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(["Auto", "1080p HD", "720p", "480p"] as const).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            setQuality(q);
                            playSfx("click");
                          }}
                          className={`py-1 rounded text-xs ${
                            quality === q
                              ? "bg-white text-black font-bold"
                              : "bg-white/10 text-white/85 hover:bg-white/20"
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#b3b3b3] uppercase mb-2">
                      Subtitles Language
                    </p>
                    <select
                      value={subtitleLang}
                      onChange={(e) => setSubtitleLang(e.target.value)}
                      className="w-full bg-black border border-white/25 rounded px-2.5 py-1.5 text-xs"
                    >
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Punjabi</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen"
              title="Fullscreen (F)"
              className="hover:scale-110 transition-transform"
            >
              {fullscreen ? (
                <Minimize className="w-6 h-6" />
              ) : (
                <Maximize className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Episodes Slide-over Drawer */}
      {drawerOpen && (
        <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-[380px] bg-[#141414]/98 border-l border-white/15 p-6 overflow-y-auto shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">{item.title}</h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close episodes drawer"
              className="p-1.5 hover:bg-white/10 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            {item.episodes.map((ep, idx) => (
              <button
                key={ep.id}
                type="button"
                onClick={() => goToEpisode(idx)}
                className={`w-full flex items-start gap-3 p-2.5 rounded-lg text-left transition-colors ${
                  idx === epIndex
                    ? "bg-white/15 border border-white/30"
                    : "hover:bg-white/5 border border-transparent"
                }`}
              >
                <img
                  src={ep.thumbnail}
                  alt={ep.title}
                  className="w-24 aspect-video object-cover rounded shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">
                    {ep.number}. {ep.title}
                  </p>
                  <p className="text-xs text-[#b3b3b3] mt-0.5 line-clamp-2">
                    {ep.description}
                  </p>
                  <p className="text-[11px] text-[#808080] mt-1">
                    {ep.durationSec}s · {ep.dateLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Overlay */}
      {shortcutsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
          onClick={() => setShortcutsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#181818] border border-white/20 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Keyboard Shortcuts</h2>
              <button onClick={() => setShortcutsOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-y-2.5 text-sm">
              {[
                ["Space / K", "Play / Pause"],
                ["← / →", "Skip -10s / +10s"],
                ["↑ / ↓", "Volume Up / Down"],
                ["M", "Mute / Unmute"],
                ["F", "Fullscreen"],
                ["C", "Subtitles / CC"],
                ["N", "Next Episode"],
                ["Esc", "Exit / Close Drawer"],
              ].map(([key, label]) => (
                <React.Fragment key={key}>
                  <code className="px-2 py-0.5 bg-white/10 rounded text-xs w-fit">
                    {key}
                  </code>
                  <span className="text-[#d4d4d4]">{label}</span>
                </React.Fragment>
              ))}
            </div>
            <p className="text-xs text-[#808080] pt-2">
              Currently viewing: <Link href={`/title/${item.id}`} className="underline text-white">Details page</Link>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WatchPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 bg-black flex items-center justify-center">
          <div className="w-12 h-12 nf-spinner" />
        </div>
      }
    >
      <WatchPlayerContent />
    </Suspense>
  );
}
