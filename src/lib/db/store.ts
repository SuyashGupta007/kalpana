import fs from "fs";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { DEFAULT_AUDIO_PREFERENCES } from "@/lib/audio-manager";
import { UserModel } from "@/lib/db/models";
import type { SafeUser, UserAccount, Profile, PlanId } from "@/types/kalpanaflix";
import { getPlanById } from "@/lib/plans";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "kalpanaflix-db.json");

interface LocalDbSchema {
  users: UserAccount[];
}

let mongoState: "unknown" | "connected" | "failed" = "unknown";
let mongoConnectPromise: Promise<boolean> | null = null;

async function tryConnectMongo(): Promise<boolean> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return false;
  if (mongoState === "connected" && mongoose.connection.readyState === 1) {
    return true;
  }
  if (mongoState === "failed") return false;

  if (!mongoConnectPromise) {
    mongoConnectPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 2500,
        bufferCommands: false,
      })
      .then(() => {
        mongoState = "connected";
        return true;
      })
      .catch(() => {
        mongoState = "failed";
        return false;
      });
  }
  return mongoConnectPromise;
}

export function getPersistenceMode(): "mongodb" | "local-json" {
  return mongoState === "connected" ? "mongodb" : "local-json";
}

function buildDefaultProfiles(): Profile[] {
  return [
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
      myList: ["sana-origin-story", "chail-diaries", "divali-nights", "golden-hour-selfies"],
      likes: ["sana-origin-story", "chail-diaries", "fit-check-chronicles"],
      watchProgress: {
        "sana-origin-story": {
          currentTime: 42,
          duration: 120,
          episodeId: "ep-origin-1",
          updatedAt: new Date().toISOString(),
        },
        "chail-diaries": {
          currentTime: 18,
          duration: 90,
          episodeId: "ep-chail-1",
          updatedAt: new Date().toISOString(),
        },
      },
      recentSearches: ["Chail", "Diwali", "Punjabi music", "Selfies"],
      notificationsRead: [],
      reminders: ["upcoming-2027-chapter"],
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
      myList: ["unfiltered-memes", "divali-nights"],
      likes: ["unfiltered-memes"],
      watchProgress: {},
      recentSearches: ["Memes", "Eyeliner"],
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
      autoplayPreviews: false,
      pin: null,
      myList: ["chail-diaries", "winter-in-chandigarh"],
      likes: ["winter-in-chandigarh"],
      watchProgress: {},
      recentSearches: ["Chandigarh", "Ludhiana"],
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
      myList: ["golden-hour-selfies"],
      likes: [],
      watchProgress: {},
      recentSearches: [],
      notificationsRead: [],
      reminders: [],
    },
  ];
}

function buildSeedUser(): UserAccount {
  const now = new Date();
  const nextMonth = new Date(now);
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  return {
    id: "user-demo-sana",
    email: "kalpana@kalpanaflix.app",
    phone: "+91 98765 04010",
    name: "Kalpana",
    passwordHash: bcrypt.hashSync("kalpanaflix123", 10),
    planId: "premium",
    memberSince: "July 2025",
    nextBillingDate: nextMonth.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    paymentLast4: "0401",
    paymentBrand: "Visa",
    membershipStatus: "active",
    audioPreferences: DEFAULT_AUDIO_PREFERENCES,
    profiles: buildDefaultProfiles(),
    billingHistory: [
      {
        id: "bill-2026-12",
        date: "1 December 2026",
        description: "KALPANAFLIX Premium — Monthly Streaming",
        amountInr: 649,
        status: "Paid",
      },
      {
        id: "bill-2026-11",
        date: "1 November 2026",
        description: "KALPANAFLIX Premium — Monthly Streaming",
        amountInr: 649,
        status: "Paid",
      },
      {
        id: "bill-2026-10",
        date: "1 October 2026",
        description: "KALPANAFLIX Premium — Monthly Streaming",
        amountInr: 649,
        status: "Paid",
      },
    ],
    createdAt: "2025-07-09T00:00:00.000Z",
  };
}

function ensureLocalDb(): LocalDbSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seeded: LocalDbSchema = { users: [buildSeedUser()] };
    fs.writeFileSync(DB_FILE, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalDbSchema;
    if (!Array.isArray(parsed.users) || parsed.users.length === 0) {
      const seeded: LocalDbSchema = { users: [buildSeedUser()] };
      fs.writeFileSync(DB_FILE, JSON.stringify(seeded, null, 2), "utf8");
      return seeded;
    }
    return parsed;
  } catch {
    const seeded: LocalDbSchema = { users: [buildSeedUser()] };
    fs.writeFileSync(DB_FILE, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }
}

function writeLocalDb(db: LocalDbSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

export function sanitizeUser(user: UserAccount): SafeUser {
  const { passwordHash: _removed, ...rest } = user;
  void _removed;
  return rest;
}

export async function findUserByEmail(email: string): Promise<UserAccount | null> {
  const normalized = email.trim().toLowerCase();
  if (await tryConnectMongo()) {
    const existing = await UserModel.findOne({ email: normalized }).lean<UserAccount>();
    if (existing) return existing;
    // Seed demo account on first empty MongoDB connection
    if (normalized === "kalpana@kalpanaflix.app") {
      const count = await UserModel.countDocuments();
      if (count === 0) {
        const seed = buildSeedUser();
        await UserModel.create(seed);
        return seed;
      }
    }
    return null;
  }
  const db = ensureLocalDb();
  return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(id: string): Promise<UserAccount | null> {
  if (await tryConnectMongo()) {
    const doc = await UserModel.findOne({ id }).lean<UserAccount>();
    if (doc) return doc;
    return null;
  }
  const db = ensureLocalDb();
  return db.users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  planId?: PlanId;
}): Promise<UserAccount> {
  const normalized = input.email.trim().toLowerCase();
  const plan = getPlanById(input.planId ?? "standard");
  const now = new Date();
  const nextMonth = new Date(now);
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const displayName =
    input.name?.trim() || normalized.split("@")[0] || "Viewer";

  const user: UserAccount = {
    id: `user-${crypto.randomUUID()}`,
    email: normalized,
    phone: input.phone?.trim() ?? "",
    name: displayName,
    passwordHash: bcrypt.hashSync(input.password, 10),
    planId: plan.id,
    memberSince: now.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    }),
    nextBillingDate: nextMonth.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    paymentLast4: "4242",
    paymentBrand: "Visa",
    membershipStatus: "active",
    audioPreferences: DEFAULT_AUDIO_PREFERENCES,
    profiles: [
      {
        ...buildDefaultProfiles()[0],
        id: `prof-${crypto.randomUUID().slice(0, 8)}`,
        name: displayName.slice(0, 14),
      },
      {
        ...buildDefaultProfiles()[3],
        id: `prof-${crypto.randomUUID().slice(0, 8)}`,
      },
    ],
    billingHistory: [
      {
        id: `bill-${Date.now()}`,
        date: now.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        description: `KALPANAFLIX ${plan.name} — Welcome Cycle`,
        amountInr: plan.monthlyPriceInr,
        status: "Paid",
      },
    ],
    createdAt: now.toISOString(),
  };

  if (await tryConnectMongo()) {
    await UserModel.create(user);
    return user;
  }
  const db = ensureLocalDb();
  db.users.push(user);
  writeLocalDb(db);
  return user;
}

export async function updateUser(
  userId: string,
  updater: (current: UserAccount) => UserAccount
): Promise<UserAccount | null> {
  if (await tryConnectMongo()) {
    const existing = await UserModel.findOne({ id: userId }).lean<UserAccount>();
    if (!existing) return null;
    const next = updater(structuredClone(existing));
    await UserModel.replaceOne({ id: userId }, next);
    return next;
  }
  const db = ensureLocalDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const next = updater(structuredClone(db.users[idx]));
  db.users[idx] = next;
  writeLocalDb(db);
  return next;
}

export async function deleteUserById(userId: string): Promise<boolean> {
  if (await tryConnectMongo()) {
    const res = await UserModel.deleteOne({ id: userId });
    return res.deletedCount > 0;
  }
  const db = ensureLocalDb();
  const before = db.users.length;
  db.users = db.users.filter((u) => u.id !== userId);
  writeLocalDb(db);
  return db.users.length < before;
}
