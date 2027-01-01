"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
import {
  audioManager,
  DEFAULT_AUDIO_PREFERENCES,
  type AudioPreferences,
  type SoundCategory,
  type SoundEvent,
} from "@/lib/audio-manager";
import { SOUNDTRACK_PLAYLIST } from "@/data/catalog";

const BGM_STORAGE_KEY = "kalpanaflix_bgm_v1";
const SPOTIFY_STORAGE_KEY = "kalpanaflix_spotify_v1";
const DEFAULT_SPOTIFY_URL = "https://open.spotify.com/playlist/37i9dQZF1DX0XUfTFmNBRM";

export function toSpotifyEmbedUrl(raw: string): string | null {
  try {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const u = new URL(trimmed);
    if (!u.hostname.includes("spotify.com")) return null;
    const cleanPath = u.pathname.replace(/^\/intl-[a-z-]+\//i, "/");
    if (cleanPath.startsWith("/embed/")) {
      return `https://open.spotify.com${cleanPath}?utm_source=generator&theme=0`;
    }
    const match = /^\/(playlist|album|track|artist)\/([a-zA-Z0-9]+)/.exec(cleanPath);
    if (!match) return null;
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
  } catch {
    return null;
  }
}

export interface BgmAudioTrack {
  id: string;
  title: string;
  url: string;
  source: "folder" | "upload";
}

export interface WatchAudioOverride {
  playing: boolean;
  volume: number;
  muted: boolean;
  isVideo?: boolean;
}

interface AudioContextValue {
  prefs: AudioPreferences;
  play: (event: SoundEvent, force?: boolean) => void;
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
  setMasterVolume: (vol: number) => void;
  setCategory: (
    cat: SoundCategory,
    patch: Partial<{ enabled: boolean; volume: number }>
  ) => void;
  resetPreferences: () => void;
  unlocked: boolean;
  bgmEnabled: boolean;
  bgmTrackIndex: number;
  toggleBgm: () => void;
  setBgmTrackIndex: (index: number) => void;
  customTracks: BgmAudioTrack[];
  activeCustomTrackIndex: number;
  addCustomTracks: (files: FileList) => void;
  selectCustomTrack: (index: number) => void;
  nextCustomTrack: () => void;
  prevCustomTrack: () => void;
  setWatchOverride: (override: WatchAudioOverride | null) => void;
  spotifyOpen: boolean;
  spotifyUrl: string;
  setSpotifyOpen: (open: boolean) => void;
  setSpotifyUrl: (url: string) => void;
}

const AudioCtx = createContext<AudioContextValue>({
  prefs: DEFAULT_AUDIO_PREFERENCES,
  play: () => {},
  toggleMute: () => {},
  setMuted: () => {},
  setMasterVolume: () => {},
  setCategory: () => {},
  resetPreferences: () => {},
  unlocked: false,
  bgmEnabled: true,
  bgmTrackIndex: 0,
  toggleBgm: () => {},
  setBgmTrackIndex: () => {},
  customTracks: [],
  activeCustomTrackIndex: 0,
  addCustomTracks: () => {},
  selectCustomTrack: () => {},
  nextCustomTrack: () => {},
  prevCustomTrack: () => {},
  setWatchOverride: () => {},
  spotifyOpen: false,
  spotifyUrl: DEFAULT_SPOTIFY_URL,
  setSpotifyOpen: () => {},
  setSpotifyUrl: () => {},
});

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [prefs, setPrefs] = useState<AudioPreferences>(DEFAULT_AUDIO_PREFERENCES);
  const [unlocked, setUnlocked] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [bgmTrackIndex, setBgmTrackIndexState] = useState(0);
  const [customTracks, setCustomTracks] = useState<BgmAudioTrack[]>([]);
  const [activeCustomTrackIndex, setActiveCustomTrackIndex] = useState(0);
  const [watchOverride, setWatchOverride] = useState<WatchAudioOverride | null>(null);
  const [spotifyOpen, setSpotifyOpenState] = useState(false);
  const [spotifyUrl, setSpotifyUrlState] = useState(DEFAULT_SPOTIFY_URL);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setPrefs(audioManager.loadPreferences());
    try {
      const raw = window.localStorage.getItem(BGM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { enabled?: boolean; trackIndex?: number };
        if (typeof parsed.enabled === "boolean") setBgmEnabled(parsed.enabled);
        if (typeof parsed.trackIndex === "number") setBgmTrackIndexState(parsed.trackIndex);
      }
    } catch {
      // ignore
    }

    try {
      const spRaw = window.localStorage.getItem(SPOTIFY_STORAGE_KEY);
      if (spRaw) {
        const sp = JSON.parse(spRaw) as { open?: boolean; url?: string };
        if (typeof sp.open === "boolean") setSpotifyOpenState(sp.open);
        if (typeof sp.url === "string" && sp.url) setSpotifyUrlState(sp.url);
      }
    } catch {
      // ignore
    }

    // Load any MP3/WAV/audio files in public/media/music/
    fetch("/api/music")
      .then((r) => (r.ok ? r.json() : { tracks: [] }))
      .then((data) => {
        if (Array.isArray(data.tracks) && data.tracks.length > 0) {
          setCustomTracks(data.tracks);
          if (audioElRef.current && !audioElRef.current.src) {
            audioElRef.current.src = data.tracks[0].url;
            audioElRef.current.setAttribute("data-track-id", data.tracks[0].id);
          }
        }
      })
      .catch(() => {});

    const unsub = audioManager.subscribe((next) => setPrefs(next));

    const handleFirstGesture = () => {
      audioManager.unlock();
      setUnlocked(true);
      const currentPrefs = audioManager.getPreferences();
      if (!currentPrefs.muted && currentPrefs.masterVolume > 0.01) {
        if (audioElRef.current && audioElRef.current.src) {
          audioElRef.current.volume = Math.max(0, Math.min(1, currentPrefs.masterVolume * 0.7));
          audioElRef.current.play().catch(() => {});
        } else if (!window.location.pathname.startsWith("/watch/")) {
          const track = SOUNDTRACK_PLAYLIST[bgmTrackIndex] ?? SOUNDTRACK_PLAYLIST[0];
          audioManager.startAmbientScore(currentPrefs.masterVolume * 0.75, track.vibe);
        }
      }
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };

    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });

    return () => {
      unsub();
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };
  }, [bgmTrackIndex]);

  // Sync HTML5 <audio> element when tracks are loaded, or fall back to Web Audio score
  useEffect(() => {
    const isWatchRoute = pathname?.startsWith("/watch/");
    const el = audioElRef.current;

    const shouldPlayOnWatch =
      isWatchRoute &&
      watchOverride &&
      !watchOverride.isVideo &&
      watchOverride.playing &&
      !watchOverride.muted &&
      watchOverride.volume > 0.01;

    const shouldPlayGlobal =
      !isWatchRoute && unlocked && bgmEnabled && !prefs.muted && prefs.masterVolume > 0.01;

    const targetVolume = isWatchRoute && watchOverride
      ? watchOverride.muted
        ? 0
        : Math.max(0, Math.min(1, watchOverride.volume))
      : prefs.muted
        ? 0
        : Math.max(0, Math.min(1, prefs.masterVolume * 0.7));

    if (customTracks.length > 0 && el) {
      audioManager.stopAmbientScore();
      const currentTrack = customTracks[activeCustomTrackIndex] ?? customTracks[0];
      if (el.getAttribute("data-track-id") !== currentTrack.id) {
        el.src = currentTrack.url;
        el.setAttribute("data-track-id", currentTrack.id);
      }
      el.volume = targetVolume;
      if (!spotifyOpen && (shouldPlayOnWatch || shouldPlayGlobal)) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
      return;
    }

    if (el) el.pause();
    if (isWatchRoute) return;

    if (shouldPlayGlobal) {
      const track = SOUNDTRACK_PLAYLIST[bgmTrackIndex] ?? SOUNDTRACK_PLAYLIST[0];
      audioManager.startAmbientScore(prefs.masterVolume * 0.75, track.vibe);
    } else {
      audioManager.stopAmbientScore();
    }
  }, [
    pathname,
    unlocked,
    bgmEnabled,
    bgmTrackIndex,
    prefs.muted,
    prefs.masterVolume,
    customTracks,
    activeCustomTrackIndex,
    watchOverride,
    spotifyOpen,
  ]);

  const persistBgm = useCallback((enabled: boolean, trackIndex: number) => {
    try {
      window.localStorage.setItem(
        BGM_STORAGE_KEY,
        JSON.stringify({ enabled, trackIndex })
      );
    } catch {
      // ignore
    }
  }, []);

  const toggleBgm = useCallback(() => {
    audioManager.unlock();
    setUnlocked(true);
    setBgmEnabled((prev) => {
      const next = !prev;
      persistBgm(next, bgmTrackIndex);
      return next;
    });
    audioManager.play("click", true);
  }, [bgmTrackIndex, persistBgm]);

  const setBgmTrackIndex = useCallback(
    (index: number) => {
      audioManager.unlock();
      setUnlocked(true);
      const safeIdx = Math.max(0, Math.min(SOUNDTRACK_PLAYLIST.length - 1, index));
      setBgmTrackIndexState(safeIdx);
      setBgmEnabled(true);
      persistBgm(true, safeIdx);
      audioManager.play("click", true);
    },
    [persistBgm]
  );

  const addCustomTracks = useCallback((files: FileList) => {
    audioManager.unlock();
    setUnlocked(true);
    const added: BgmAudioTrack[] = Array.from(files).map((file) => ({
      id: `upload-${file.name}-${file.size}-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
      url: URL.createObjectURL(file),
      source: "upload",
    }));
    if (added.length === 0) return;
    setCustomTracks((prev) => {
      const next = [...added, ...prev];
      return next;
    });
    setActiveCustomTrackIndex(0);
    setBgmEnabled(true);
    audioManager.play("success", true);
  }, []);

  const selectCustomTrack = useCallback((index: number) => {
    audioManager.unlock();
    setUnlocked(true);
    setActiveCustomTrackIndex(index);
    setBgmEnabled(true);
    audioManager.play("click", true);
  }, []);

  const nextCustomTrack = useCallback(() => {
    if (customTracks.length === 0) return;
    setActiveCustomTrackIndex((i) => (i + 1) % customTracks.length);
  }, [customTracks.length]);

  const prevCustomTrack = useCallback(() => {
    if (customTracks.length === 0) return;
    setActiveCustomTrackIndex((i) => (i - 1 + customTracks.length) % customTracks.length);
  }, [customTracks.length]);

  const setSpotifyOpen = useCallback(
    (open: boolean) => {
      setSpotifyOpenState(open);
      try {
        window.localStorage.setItem(
          SPOTIFY_STORAGE_KEY,
          JSON.stringify({ open, url: spotifyUrl })
        );
      } catch {
        // ignore
      }
    },
    [spotifyUrl]
  );

  const setSpotifyUrl = useCallback(
    (url: string) => {
      setSpotifyUrlState(url);
      setSpotifyOpenState(true);
      try {
        window.localStorage.setItem(
          SPOTIFY_STORAGE_KEY,
          JSON.stringify({ open: true, url })
        );
      } catch {
        // ignore
      }
    },
    []
  );

  const play = useCallback((event: SoundEvent, force = false) => {
    audioManager.unlock();
    setUnlocked(true);
    audioManager.play(event, force);
  }, []);

  const toggleMute = useCallback(() => {
    audioManager.unlock();
    setUnlocked(true);
    const nextMuted = audioManager.toggleMute();
    if (!nextMuted) {
      audioManager.play("click", true);
    }
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    audioManager.unlock();
    audioManager.setMuted(muted);
  }, []);

  const setMasterVolume = useCallback((vol: number) => {
    audioManager.unlock();
    audioManager.setMasterVolume(vol);
  }, []);

  const setCategory = useCallback(
    (cat: SoundCategory, patch: Partial<{ enabled: boolean; volume: number }>) => {
      audioManager.unlock();
      audioManager.setCategory(cat, patch);
    },
    []
  );

  const resetPreferences = useCallback(() => {
    audioManager.unlock();
    audioManager.resetPreferences();
    audioManager.play("success", true);
  }, []);

  return (
    <AudioCtx.Provider
      value={{
        prefs,
        play,
        toggleMute,
        setMuted,
        setMasterVolume,
        setCategory,
        resetPreferences,
        unlocked,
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
        setWatchOverride,
        spotifyOpen,
        spotifyUrl,
        setSpotifyOpen,
        setSpotifyUrl,
      }}
    >
      <audio
        ref={audioElRef}
        loop={customTracks.length <= 1}
        preload="auto"
        onEnded={nextCustomTrack}
        className="hidden"
      />
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio() {
  return useContext(AudioCtx);
}
