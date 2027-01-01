"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ShieldCheck, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Footer } from "@/components/Footer";
import { PLANS, getPlanById } from "@/lib/plans";
import type { PlanId } from "@/types/kalpanaflix";
import { useAudio } from "@/components/AudioProvider";
import { useApp } from "@/components/AppProvider";

function SignupContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { play } = useAudio();
  const { setUser } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("");
  const [planId, setPlanId] = useState<PlanId>("premium");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPlan = getPlanById(planId);

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      play("error");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      play("error");
      return;
    }
    play("nav");
    setStep(2);
  };

  const handleComplete = async () => {
    setError(null);
    setSubmitting(true);
    play("click");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name: name.trim() || email.split("@")[0],
          planId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        play("error");
        setError(data.error || "Unable to create account.");
        setStep(1);
        return;
      }
      play("success");
      setUser(data.user);
      router.push("/profiles");
    } catch {
      play("error");
      setError("Network error while creating your membership.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-white flex flex-col">
      <header className="h-[88px] border-b border-white/10">
        <div className="max-w-[1200px] mx-auto h-full px-6 md:px-10 flex items-center justify-between">
          <Link href="/" onClick={() => play("nav")}>
            <BrandLogo size="lg" className="h-8 sm:h-10" />
          </Link>
          <Link
            href="/login"
            onClick={() => play("nav")}
            className="text-base font-semibold text-white hover:underline"
          >
            Sign In
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-[1040px] w-full mx-auto px-6 py-12 sm:py-16">
        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                s <= step ? "w-16 bg-[#E50914]" : "w-10 bg-white/20"
              }`}
            />
          ))}
        </div>

        {error && (
          <div className="max-w-[520px] mx-auto mb-6 p-3.5 rounded bg-[#e87c03]/15 border border-[#e87c03]/60 text-sm text-[#ffd5a6] flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 text-[#e87c03]" />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Account Creation */}
        {step === 1 && (
          <form onSubmit={handleStep1} className="max-w-[460px] mx-auto space-y-5">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#b3b3b3] mb-2">
                Step <strong>1</strong> of <strong>3</strong>
              </p>
              <h1 className="text-3xl font-bold leading-tight mb-2">
                Create a password to start your membership
              </h1>
              <p className="text-[15px] text-[#b3b3b3]">
                Just a few more steps and you&apos;re done! We hate paperwork too.
              </p>
            </div>

            <div className="space-y-3.5">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-[54px] px-4 rounded bg-[#161616] border border-white/30 text-white placeholder:text-[#808080] focus:outline-none focus:ring-2 focus:ring-white"
              />
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-[54px] px-4 rounded bg-[#161616] border border-white/30 text-white placeholder:text-[#808080] focus:outline-none focus:ring-2 focus:ring-white"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Add a password (6+ characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-[54px] px-4 rounded bg-[#161616] border border-white/30 text-white placeholder:text-[#808080] focus:outline-none focus:ring-2 focus:ring-white"
              />
            </div>

            <button
              type="submit"
              className="w-full h-[56px] rounded bg-[#E50914] hover:bg-[#c11119] text-white text-xl font-semibold transition-colors"
            >
              Next
            </button>
          </form>
        )}

        {/* Step 2: Choose Plan */}
        {step === 2 && (
          <div className="space-y-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#b3b3b3] mb-2">
                Step <strong>2</strong> of <strong>3</strong>
              </p>
              <h1 className="text-3xl font-bold mb-2">
                Choose the plan that&apos;s right for you
              </h1>
              <p className="text-[#b3b3b3]">
                Switch or cancel anytime. Zero real billing in this showcase.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PLANS.map((plan) => {
                const active = plan.id === planId;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setPlanId(plan.id);
                      play("click");
                    }}
                    className={`relative rounded-xl p-2 text-left transition-all border ${
                      active
                        ? "border-white bg-[#1b1b1b] shadow-[0_0_28px_rgba(229,9,20,0.28)] scale-[1.02]"
                        : "border-white/15 bg-[#141414] hover:border-white/40"
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#E50914] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                        Most Popular
                      </span>
                    )}
                    <div
                      className="rounded-lg p-4 mb-4 min-h-[88px] flex flex-col justify-between"
                      style={{ background: plan.gradient }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {plan.name}
                          </h3>
                          <p className="text-xs text-white/85">{plan.tagline}</p>
                        </div>
                        {active && (
                          <span className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center">
                            <Check className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="px-3 pb-4 space-y-3 text-sm divide-y divide-white/10">
                      <div className="pb-2">
                        <p className="text-[11px] text-[#808080]">Monthly price</p>
                        <p className="font-bold text-white">₹{plan.monthlyPriceInr}</p>
                      </div>
                      <div className="pt-2 pb-2">
                        <p className="text-[11px] text-[#808080]">Video &amp; sound quality</p>
                        <p className="font-medium text-white">{plan.quality}</p>
                      </div>
                      <div className="pt-2 pb-2">
                        <p className="text-[11px] text-[#808080]">Resolution</p>
                        <p className="font-medium text-white">{plan.resolution}</p>
                      </div>
                      <div className="pt-2 pb-2">
                        <p className="text-[11px] text-[#808080]">Supported devices</p>
                        <p className="font-medium text-white text-xs">{plan.devices}</p>
                      </div>
                      <div className="pt-2">
                        <p className="text-[11px] text-[#808080]">Spatial audio</p>
                        <p className="font-medium text-white">
                          {plan.spatialAudio ? "Included" : "Standard"}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  play("nav");
                  setStep(1);
                }}
                className="px-8 h-[52px] rounded border border-white/30 hover:border-white text-white font-semibold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  play("nav");
                  setStep(3);
                }}
                className="px-16 h-[52px] rounded bg-[#E50914] hover:bg-[#c11119] text-white text-lg font-semibold transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation & Activation */}
        {step === 3 && (
          <div className="max-w-[480px] mx-auto space-y-6 text-center">
            <div className="w-16 h-16 rounded-full border-2 border-[#E50914] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8 text-[#E50914]" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#b3b3b3] mb-2">
                Step <strong>3</strong> of <strong>3</strong>
              </p>
              <h1 className="text-3xl font-bold mb-2">
                Ready to start streaming
              </h1>
              <p className="text-[#b3b3b3] text-sm">
                This is a personal showcase — no real payment card is needed or charged.
              </p>
            </div>

            <div className="bg-[#161616] border border-white/15 rounded-xl p-5 text-left space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#b3b3b3]">Account</span>
                <span className="text-sm font-semibold text-white">{email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#b3b3b3]">Selected Plan</span>
                <span className="text-sm font-semibold text-white">
                  {selectedPlan.name} ({selectedPlan.resolution})
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-sm text-[#b3b3b3]">Showcase Price</span>
                <span className="text-sm font-bold text-[#46d369]">
                  ₹0 today (Demo: ₹{selectedPlan.monthlyPriceInr}/mo)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  play("nav");
                  setStep(2);
                }}
                className="flex-1 h-[54px] rounded border border-white/30 hover:border-white text-white font-semibold"
              >
                Change Plan
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleComplete}
                className="flex-[2] h-[54px] rounded bg-[#E50914] hover:bg-[#c11119] disabled:opacity-60 text-white text-lg font-semibold transition-colors"
              >
                {submitting ? "Activating..." : "Start Membership"}
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer variant="auth" />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="w-10 h-10 nf-spinner" />
        </div>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
