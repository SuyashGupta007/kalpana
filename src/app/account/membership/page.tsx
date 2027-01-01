"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CreditCard, AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PLANS, getPlanById } from "@/lib/plans";
import { useApp } from "@/components/AppProvider";
import { useAudio } from "@/components/AudioProvider";
import type { PlanId } from "@/types/kalpanaflix";

export default function MembershipSettingsPage() {
  const { user, authenticated, setUser } = useApp();
  const { play } = useAudio();
  const [notice, setNotice] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const currentPlan = getPlanById(user?.planId || "premium");

  const changePlan = async (planId: PlanId) => {
    if (!authenticated) {
      setNotice("Please sign in to change your membership plan.");
      play("error");
      return;
    }
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      play("success");
      setNotice(`Plan updated to ${getPlanById(planId).name}.`);
    }
  };

  const updateStatus = async (status: "active" | "paused" | "cancelled") => {
    if (!authenticated) return;
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membershipStatus: status }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setCancelOpen(false);
      play(status === "active" ? "success" : "click");
      setNotice(`Membership status updated to ${status}.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />

      <main className="max-w-[1060px] mx-auto px-4 sm:px-6 md:px-10 pt-28 pb-20 space-y-8">
        <Link
          href="/account"
          onClick={() => play("nav")}
          className="inline-flex items-center gap-1.5 text-sm text-[#b3b3b3] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Account
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">
              Membership &amp; Billing
            </h1>
            <p className="text-sm text-[#b3b3b3] mt-1">
              Manage your plan tier, billing schedule, and payment details.
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              user?.membershipStatus === "cancelled"
                ? "bg-[#E50914]/20 text-[#ff6b72]"
                : user?.membershipStatus === "paused"
                ? "bg-[#e87c03]/20 text-[#ffd5a6]"
                : "bg-[#46d369]/20 text-[#46d369]"
            }`}
          >
            {user?.membershipStatus || "active"}
          </span>
        </div>

        {notice && (
          <div className="p-3.5 rounded-lg bg-[#46d369]/15 border border-[#46d369]/40 text-sm text-[#a6f4c5]">
            {notice}
          </div>
        )}

        {/* Current Plan Card */}
        <section className="bg-[#181818] border border-white/10 rounded-xl p-6 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-[#b3b3b3]">
              Current Plan
            </p>
            <h2 className="text-2xl font-bold">
              {currentPlan.name} · ₹{currentPlan.monthlyPriceInr}/month
            </h2>
            <p className="text-sm text-[#b3b3b3]">
              {currentPlan.resolution} · {currentPlan.concurrentStreams} simultaneous stream(s) · Next billing date: {user?.nextBillingDate || "1 February 2027"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-[#111] px-4 py-2.5 rounded border border-white/15 text-sm">
              <CreditCard className="w-4 h-4 text-[#b3b3b3]" />
              <span>
                {user?.paymentBrand || "Visa"} •••• {user?.paymentLast4 || "0401"}
              </span>
            </div>
          </div>
        </section>

        {/* Change Plan Grid */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Switch Plan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLANS.map((plan) => {
              const isCurrent = plan.id === currentPlan.id;
              return (
                <div
                  key={plan.id}
                  className={`rounded-xl p-4 border flex flex-col justify-between gap-4 ${
                    isCurrent
                      ? "bg-[#1f1f1f] border-white"
                      : "bg-[#161616] border-white/15"
                  }`}
                >
                  <div>
                    <div
                      className="rounded-lg p-3.5 mb-3"
                      style={{ background: plan.gradient }}
                    >
                      <p className="text-lg font-bold">{plan.name}</p>
                      <p className="text-xs text-white/85">{plan.resolution}</p>
                    </div>
                    <p className="text-2xl font-black mb-2">
                      ₹{plan.monthlyPriceInr}
                      <span className="text-xs font-normal text-[#b3b3b3]">
                        /mo
                      </span>
                    </p>
                    <p className="text-xs text-[#b3b3b3] leading-relaxed">
                      {plan.devices} · Up to {plan.concurrentStreams} device(s)
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => changePlan(plan.id)}
                    className={`w-full py-2 rounded text-sm font-semibold transition-colors ${
                      isCurrent
                        ? "bg-white/10 text-[#46d369] inline-flex items-center justify-center gap-1"
                        : "bg-white text-black hover:bg-white/85"
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <Check className="w-4 h-4" />
                        Current Plan
                      </>
                    ) : (
                      "Switch"
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Billing History */}
        <section className="bg-[#181818] border border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold">Billing History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-[#808080] uppercase border-b border-white/10">
                <tr>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Description</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {(user?.billingHistory || [
                  {
                    id: "demo-1",
                    date: "1 December 2026",
                    description: "KALPANAFLIX Premium — Monthly Streaming",
                    amountInr: 649,
                    status: "Paid" as const,
                  },
                ]).map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4 whitespace-nowrap">{entry.date}</td>
                    <td className="py-3 pr-4 text-[#d4d4d4]">{entry.description}</td>
                    <td className="py-3 pr-4 font-semibold">₹{entry.amountInr}</td>
                    <td className="py-3 text-[#46d369] font-medium">{entry.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cancel / Pause */}
        <section className="flex flex-wrap items-center gap-3 pt-2">
          {user?.membershipStatus === "cancelled" || user?.membershipStatus === "paused" ? (
            <button
              type="button"
              onClick={() => updateStatus("active")}
              className="px-6 py-2.5 rounded bg-[#E50914] text-white font-semibold text-sm"
            >
              Restart Membership
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => updateStatus("paused")}
                className="px-6 py-2.5 rounded border border-white/30 hover:border-white text-sm"
              >
                Pause for 1 Month
              </button>
              <button
                type="button"
                onClick={() => {
                  play("modalOpen");
                  setCancelOpen(true);
                }}
                className="px-6 py-2.5 rounded border border-[#E50914]/50 text-[#ff6b72] hover:bg-[#E50914] hover:text-white text-sm transition-colors"
              >
                Cancel Membership
              </button>
            </>
          )}
        </section>
      </main>

      {cancelOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
          onClick={() => setCancelOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-[#181818] border border-white/20 rounded-xl p-7 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#e87c03]">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-xl font-bold text-white">Cancel Membership?</h3>
            </div>
            <p className="text-sm text-[#b3b3b3]">
              Your saved profiles and My List remain intact if you restart later.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelOpen(false)}
                className="px-5 py-2 rounded bg-white text-black font-semibold text-sm"
              >
                Keep Membership
              </button>
              <button
                type="button"
                onClick={() => updateStatus("cancelled")}
                className="px-5 py-2 rounded bg-[#E50914] text-white font-semibold text-sm"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer variant="browse" />
    </div>
  );
}
