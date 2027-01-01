import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionFromCookies, ACTIVE_PROFILE_COOKIE } from "@/lib/auth";
import { sanitizeUser, updateUser } from "@/lib/db/store";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("select"),
    profileId: z.string(),
    pin: z.string().optional(),
  }),
  z.object({
    action: z.literal("create"),
    name: z.string().min(1).max(24),
    avatar: z.string().min(1),
    isKids: z.boolean().optional(),
    language: z.string().optional(),
    maturityRating: z.enum(["U", "U/A 7+", "U/A 13+", "U/A 16+", "A"]).optional(),
    autoplayNext: z.boolean().optional(),
    autoplayPreviews: z.boolean().optional(),
    pin: z.string().max(4).nullable().optional(),
  }),
  z.object({
    action: z.literal("update"),
    profileId: z.string(),
    name: z.string().min(1).max(24).optional(),
    avatar: z.string().optional(),
    isKids: z.boolean().optional(),
    language: z.string().optional(),
    maturityRating: z.enum(["U", "U/A 7+", "U/A 13+", "U/A 16+", "A"]).optional(),
    autoplayNext: z.boolean().optional(),
    autoplayPreviews: z.boolean().optional(),
    pin: z.string().max(4).nullable().optional(),
  }),
  z.object({
    action: z.literal("delete"),
    profileId: z.string(),
  }),
  z.object({
    action: z.literal("toggleMyList"),
    profileId: z.string(),
    titleId: z.string(),
  }),
  z.object({
    action: z.literal("toggleLike"),
    profileId: z.string(),
    titleId: z.string(),
  }),
  z.object({
    action: z.literal("toggleReminder"),
    profileId: z.string(),
    titleId: z.string(),
  }),
  z.object({
    action: z.literal("progress"),
    profileId: z.string(),
    titleId: z.string(),
    episodeId: z.string().optional(),
    currentTime: z.number().min(0),
    duration: z.number().min(1),
    completed: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("searchHistory"),
    profileId: z.string(),
    query: z.string().min(1).max(60),
  }),
  z.object({
    action: z.literal("markNotificationsRead"),
    profileId: z.string(),
    notificationIds: z.array(z.string()),
  }),
]);

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile action payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let pinError = false;
    let selectedProfileId: string | null = null;

    const updated = await updateUser(session.userId, (curr) => {
      switch (data.action) {
        case "select": {
          const target = curr.profiles.find((p) => p.id === data.profileId);
          if (target) {
            if (target.pin && target.pin !== data.pin) {
              pinError = true;
              return curr;
            }
            selectedProfileId = target.id;
          }
          return curr;
        }
        case "create": {
          if (curr.profiles.length >= 6) return curr;
          curr.profiles.push({
            id: `prof-${crypto.randomUUID().slice(0, 8)}`,
            name: data.name.trim(),
            avatar: data.avatar,
            isKids: Boolean(data.isKids),
            language: data.language || "English",
            maturityRating: data.maturityRating || (data.isKids ? "U" : "U/A 16+"),
            autoplayNext: data.autoplayNext ?? true,
            autoplayPreviews: data.autoplayPreviews ?? true,
            pin: data.pin || null,
            myList: [],
            likes: [],
            watchProgress: {},
            recentSearches: [],
            notificationsRead: [],
            reminders: [],
          });
          return curr;
        }
        case "update": {
          const p = curr.profiles.find((x) => x.id === data.profileId);
          if (!p) return curr;
          if (data.name !== undefined) p.name = data.name.trim();
          if (data.avatar !== undefined) p.avatar = data.avatar;
          if (data.isKids !== undefined) p.isKids = data.isKids;
          if (data.language !== undefined) p.language = data.language;
          if (data.maturityRating !== undefined) p.maturityRating = data.maturityRating;
          if (data.autoplayNext !== undefined) p.autoplayNext = data.autoplayNext;
          if (data.autoplayPreviews !== undefined) p.autoplayPreviews = data.autoplayPreviews;
          if (data.pin !== undefined) p.pin = data.pin || null;
          return curr;
        }
        case "delete": {
          if (curr.profiles.length <= 1) return curr;
          curr.profiles = curr.profiles.filter((x) => x.id !== data.profileId);
          return curr;
        }
        case "toggleMyList": {
          const p = curr.profiles.find((x) => x.id === data.profileId);
          if (!p) return curr;
          if (p.myList.includes(data.titleId)) {
            p.myList = p.myList.filter((id) => id !== data.titleId);
          } else {
            p.myList.unshift(data.titleId);
          }
          return curr;
        }
        case "toggleLike": {
          const p = curr.profiles.find((x) => x.id === data.profileId);
          if (!p) return curr;
          if (p.likes.includes(data.titleId)) {
            p.likes = p.likes.filter((id) => id !== data.titleId);
          } else {
            p.likes.unshift(data.titleId);
          }
          return curr;
        }
        case "toggleReminder": {
          const p = curr.profiles.find((x) => x.id === data.profileId);
          if (!p) return curr;
          if (p.reminders.includes(data.titleId)) {
            p.reminders = p.reminders.filter((id) => id !== data.titleId);
          } else {
            p.reminders.unshift(data.titleId);
          }
          return curr;
        }
        case "progress": {
          const p = curr.profiles.find((x) => x.id === data.profileId);
          if (!p) return curr;
          p.watchProgress = p.watchProgress || {};
          p.watchProgress[data.titleId] = {
            currentTime: data.currentTime,
            duration: data.duration,
            episodeId: data.episodeId,
            completed: data.completed ?? data.currentTime / data.duration >= 0.92,
            updatedAt: new Date().toISOString(),
          };
          return curr;
        }
        case "searchHistory": {
          const p = curr.profiles.find((x) => x.id === data.profileId);
          if (!p) return curr;
          const q = data.query.trim();
          p.recentSearches = [q, ...p.recentSearches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 8);
          return curr;
        }
        case "markNotificationsRead": {
          const p = curr.profiles.find((x) => x.id === data.profileId);
          if (!p) return curr;
          const set = new Set([...p.notificationsRead, ...data.notificationIds]);
          p.notificationsRead = Array.from(set);
          return curr;
        }
      }
    });

    if (pinError) {
      return NextResponse.json({ error: "Incorrect profile PIN." }, { status: 403 });
    }
    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const res = NextResponse.json({ user: sanitizeUser(updated) });
    if (selectedProfileId) {
      res.cookies.set(ACTIVE_PROFILE_COOKIE, selectedProfileId, {
        httpOnly: false,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return res;
  } catch (err) {
    console.error("/api/profiles error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
