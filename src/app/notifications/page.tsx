"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Play } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NOTIFICATIONS } from "@/data/catalog";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";

export default function NotificationsPage() {
  const { activeProfile, markNotificationsRead } = useApp();
  const { play } = useAudio();
  const [filter, setFilter] = useState<"all" | "new" | "story" | "reminder">("all");

  const visible = NOTIFICATIONS.filter(
    (n) => filter === "all" || n.category === filter
  );
  const unreadCount = NOTIFICATIONS.filter(
    (n) => !activeProfile.notificationsRead.includes(n.id)
  ).length;

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[960px] mx-auto px-4 sm:px-6 md:px-10 pt-28 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Bell className="w-7 h-7 text-[#E50914]" />
            <div>
              <h1 className="text-3xl font-bold">Notifications</h1>
              <p className="text-sm text-[#b3b3b3]">
                {unreadCount} unread updates
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              play("success");
              markNotificationsRead(NOTIFICATIONS.map((n) => n.id));
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-white/25 hover:border-white text-sm"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(
            [
              ["all", "All"],
              ["new", "New Arrivals"],
              ["story", "Story Drops"],
              ["reminder", "Reminders"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setFilter(key);
                play("click");
              }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === key
                  ? "bg-white text-black"
                  : "bg-white/10 text-[#e5e5e5] hover:bg-white/20"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-white/10 bg-[#181818] border border-white/10 rounded-xl overflow-hidden">
          {visible.map((n) => {
            const isRead = activeProfile.notificationsRead.includes(n.id);
            return (
              <div
                key={n.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors ${
                  isRead ? "opacity-80" : "bg-white/[0.03]"
                }`}
              >
                <div className="relative w-full sm:w-44 aspect-video rounded overflow-hidden shrink-0">
                  <img
                    src={n.image}
                    alt={n.title}
                    className="w-full h-full object-cover"
                  />
                  {!isRead && (
                    <span className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-[#E50914] shadow" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-white">{n.title}</p>
                  <p className="text-sm text-[#b3b3b3] mt-1">{n.subtitle}</p>
                  <p className="text-xs text-[#808080] mt-2">{n.dateLabel}</p>
                </div>

                <Link
                  href={`/watch/${n.targetTitleId}`}
                  onClick={() => {
                    play("play");
                    markNotificationsRead([n.id]);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded bg-white text-black font-semibold text-sm hover:bg-white/85 shrink-0"
                >
                  <Play className="w-4 h-4 fill-black" />
                  {n.actionLabel}
                </Link>
              </div>
            );
          })}
        </div>
      </main>

      <Footer variant="browse" />
    </div>
  );
}
