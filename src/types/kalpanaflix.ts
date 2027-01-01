import type { AudioPreferences } from "@/lib/audio-manager";

export type PlanId = "mobile" | "basic" | "standard" | "premium";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPriceInr: number;
  quality: string;
  resolution: string;
  spatialAudio: boolean;
  devices: string;
  concurrentStreams: number;
  downloadDevices: number;
  gradient: string;
  popular?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  isKids: boolean;
  language: string;
  maturityRating: "U" | "U/A 7+" | "U/A 13+" | "U/A 16+" | "A";
  autoplayNext: boolean;
  autoplayPreviews: boolean;
  pin?: string | null;
  myList: string[];
  likes: string[];
  watchProgress: Record<
    string,
    {
      currentTime: number;
      duration: number;
      episodeId?: string;
      updatedAt: string;
      completed?: boolean;
    }
  >;
  recentSearches: string[];
  notificationsRead: string[];
  reminders: string[];
}

export interface UserAccount {
  id: string;
  email: string;
  phone?: string;
  name: string;
  passwordHash: string;
  planId: PlanId;
  memberSince: string;
  nextBillingDate: string;
  paymentLast4: string;
  paymentBrand: string;
  membershipStatus: "active" | "paused" | "cancelled";
  audioPreferences: AudioPreferences;
  profiles: Profile[];
  billingHistory: {
    id: string;
    date: string;
    description: string;
    amountInr: number;
    status: "Paid" | "Refunded" | "Pending";
  }[];
  createdAt: string;
}

export type SafeUser = Omit<UserAccount, "passwordHash">;

export interface MediaEpisode {
  id: string;
  number: number;
  season: number;
  title: string;
  description: string;
  durationSec: number;
  dateLabel: string;
  thumbnail: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  permalink?: string;
  subtitles?: {
    time: number;
    end: number;
    text: string;
  }[];
  mood?: string;
  location?: string;
}

export type SoundtrackVibe = "bollywood" | "bts" | "english-love";

export interface SoundtrackInfo {
  title: string;
  artist: string;
  vibe: SoundtrackVibe;
  spotifyUrl: string;
}

export interface StoryItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  kind: "series" | "movie" | "collection";
  featured?: boolean;
  top10Rank?: number;
  matchScore: number;
  year: number;
  dateLabel: string;
  maturityRating: "U" | "U/A 7+" | "U/A 13+" | "U/A 16+" | "A";
  durationLabel: string;
  durationSec: number;
  quality: "HD" | "4K" | "Spatial Audio";
  language: string;
  genres: string[];
  moods: string[];
  cast: string[];
  tags: string[];
  poster: string; // vertical 2:3 or 3:4 portrait artwork
  backdrop: string; // wide 16:9 hero/card artwork
  mediaUrl: string; // local mp4 or image for slideshow
  mediaType: "image" | "video";
  permalink?: string;
  episodes: MediaEpisode[];
  chapterCount: number;
  memoryCount: number;
  accentColor: string;
  isNew?: boolean;
  comingSoon?: boolean;
  releaseLabel?: string;
  soundtrack?: SoundtrackInfo;
}

export interface ContentRow {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  ranked?: boolean;
  itemIds: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  category: "new" | "reminder" | "story";
  dateLabel: string;
  image: string;
  targetTitleId: string;
  actionLabel: string;
}

export interface InstagramManifestItem {
  index: number;
  id: string;
  permalink: string;
  type: "reel" | "photo";
  localImage: string;
  localVideo?: string;
  alt: string;
  dateLabel: string;
  year: number;
}
