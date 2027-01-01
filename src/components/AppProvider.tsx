"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Profile, SafeUser, StoryItem } from "@/types/kalpanaflix";
import { audioManager } from "@/lib/audio-manager";

interface AuthContextValue {
  user: SafeUser | null;
  activeProfile: Profile;
  authenticated: boolean;
  loading: boolean;
  persistence: "mongodb" | "local-json";
  refresh: () => Promise<void>;
  setUser: (u: SafeUser | null) => void;
  selectProfile: (profileId: string, pin?: string) => Promise<{ ok: boolean; error?: string }>;
  toggleMyList: (titleId: string) => Promise<void>;
  toggleLike: (titleId: string) => Promise<void>;
  toggleReminder: (titleId: string) => Promise<void>;
  saveProgress: (
    titleId: string,
    currentTime: number,
    duration: number,
    episodeId?: string,
    completed?: boolean
  ) => Promise<void>;
  addSearchHistory: (query: string) => Promise<void>;
  markNotificationsRead: (ids: string[]) => Promise<void>;
  logout: () => Promise<void>;
  activeModalItem: StoryItem | null;
  openDetailsModal: (item: StoryItem) => void;
  closeDetailsModal: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GUEST_STORAGE_KEY = "kalpanaflix_guest_profile_v1";

const DEFAULT_GUEST_PROFILE: Profile = {
  id: "guest-viewer",
  name: "Kalpana",
  avatar: "/media/avatar.jpg",
  isKids: false,
  language: "English",
  maturityRating: "U/A 16+",
  autoplayNext: true,
  autoplayPreviews: true,
  pin: null,
  myList: ["sana-origin-story", "chail-diaries", "divali-nights"],
  likes: ["sana-origin-story", "chail-diaries"],
  watchProgress: {
    "sana-origin-story": {
      currentTime: 36,
      duration: 120,
      episodeId: "ep-origin-1",
      updatedAt: new Date().toISOString(),
    },
  },
  recentSearches: ["Chail", "Diwali", "Punjabi music"],
  notificationsRead: [],
  reminders: ["upcoming-2027-chapter"],
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [guestProfile, setGuestProfile] = useState<Profile>(DEFAULT_GUEST_PROFILE);
  const [loading, setLoading] = useState(true);
  const [persistence, setPersistence] = useState<"mongodb" | "local-json">("local-json");
  const [activeModalItem, setActiveModalItem] = useState<StoryItem | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
      if (raw) {
        setGuestProfile({ ...DEFAULT_GUEST_PROFILE, ...JSON.parse(raw) });
      }
    } catch {
      // ignore
    }
  }, []);

  const persistGuest = useCallback((next: Profile) => {
    setGuestProfile(next);
    try {
      window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setPersistence(data.persistence === "mongodb" ? "mongodb" : "local-json");
      if (data.authenticated && data.user) {
        setUser(data.user);
        setActiveProfileId(data.activeProfileId || data.user.profiles[0]?.id || null);
        if (data.user.audioPreferences) {
          audioManager.setPreferences(data.user.audioPreferences);
        }
      } else {
        setUser(null);
        setActiveProfileId(null);
      }
    } catch {
      // offline/fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const activeProfile = useMemo<Profile>(() => {
    if (user && user.profiles.length > 0) {
      return (
        user.profiles.find((p) => p.id === activeProfileId) || user.profiles[0]
      );
    }
    return guestProfile;
  }, [user, activeProfileId, guestProfile]);

  const selectProfile = useCallback(
    async (profileId: string, pin?: string) => {
      if (!user) {
        setActiveProfileId(profileId);
        return { ok: true };
      }
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "select", profileId, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "Unable to select profile." };
      }
      setUser(data.user);
      setActiveProfileId(profileId);
      return { ok: true };
    },
    [user]
  );

  const toggleMyList = useCallback(
    async (titleId: string) => {
      const adding = !activeProfile.myList.includes(titleId);
      audioManager.play(adding ? "listAdd" : "listRemove");
      if (!user) {
        persistGuest({
          ...guestProfile,
          myList: adding
            ? [titleId, ...guestProfile.myList]
            : guestProfile.myList.filter((id) => id !== titleId),
        });
        return;
      }
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggleMyList",
          profileId: activeProfile.id,
          titleId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    [activeProfile, guestProfile, persistGuest, user]
  );

  const toggleLike = useCallback(
    async (titleId: string) => {
      const adding = !activeProfile.likes.includes(titleId);
      audioManager.play(adding ? "success" : "click");
      if (!user) {
        persistGuest({
          ...guestProfile,
          likes: adding
            ? [titleId, ...guestProfile.likes]
            : guestProfile.likes.filter((id) => id !== titleId),
        });
        return;
      }
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggleLike",
          profileId: activeProfile.id,
          titleId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    [activeProfile, guestProfile, persistGuest, user]
  );

  const toggleReminder = useCallback(
    async (titleId: string) => {
      const adding = !activeProfile.reminders.includes(titleId);
      audioManager.play(adding ? "notification" : "click");
      if (!user) {
        persistGuest({
          ...guestProfile,
          reminders: adding
            ? [titleId, ...guestProfile.reminders]
            : guestProfile.reminders.filter((id) => id !== titleId),
        });
        return;
      }
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggleReminder",
          profileId: activeProfile.id,
          titleId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    [activeProfile, guestProfile, persistGuest, user]
  );

  const saveProgress = useCallback(
    async (
      titleId: string,
      currentTime: number,
      duration: number,
      episodeId?: string,
      completed?: boolean
    ) => {
      const entry = {
        currentTime,
        duration,
        episodeId,
        completed: completed ?? currentTime / duration >= 0.92,
        updatedAt: new Date().toISOString(),
      };
      if (!user) {
        persistGuest({
          ...guestProfile,
          watchProgress: {
            ...guestProfile.watchProgress,
            [titleId]: entry,
          },
        });
        return;
      }
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "progress",
          profileId: activeProfile.id,
          titleId,
          episodeId,
          currentTime,
          duration,
          completed,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    [activeProfile, guestProfile, persistGuest, user]
  );

  const addSearchHistory = useCallback(
    async (query: string) => {
      const q = query.trim();
      if (!q) return;
      if (!user) {
        persistGuest({
          ...guestProfile,
          recentSearches: [
            q,
            ...guestProfile.recentSearches.filter(
              (x) => x.toLowerCase() !== q.toLowerCase()
            ),
          ].slice(0, 8),
        });
        return;
      }
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "searchHistory",
          profileId: activeProfile.id,
          query: q,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    [activeProfile, guestProfile, persistGuest, user]
  );

  const markNotificationsRead = useCallback(
    async (ids: string[]) => {
      if (!ids.length) return;
      if (!user) {
        const merged = Array.from(new Set([...guestProfile.notificationsRead, ...ids]));
        persistGuest({ ...guestProfile, notificationsRead: merged });
        return;
      }
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "markNotificationsRead",
          profileId: activeProfile.id,
          notificationIds: ids,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    [activeProfile, guestProfile, persistGuest, user]
  );

  const logout = useCallback(async () => {
    audioManager.play("menuClose");
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setActiveProfileId(null);
  }, []);

  const openDetailsModal = useCallback((item: StoryItem) => {
    audioManager.play("modalOpen");
    setActiveModalItem(item);
  }, []);

  const closeDetailsModal = useCallback(() => {
    audioManager.play("modalClose");
    setActiveModalItem(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        activeProfile,
        authenticated: Boolean(user),
        loading,
        persistence,
        refresh,
        setUser,
        selectProfile,
        toggleMyList,
        toggleLike,
        toggleReminder,
        saveProgress,
        addSearchHistory,
        markNotificationsRead,
        logout,
        activeModalItem,
        openDetailsModal,
        closeDetailsModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
