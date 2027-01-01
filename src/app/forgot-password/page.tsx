"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Footer } from "@/components/Footer";
import { useAudio } from "@/components/AudioProvider";

export default function ForgotPasswordPage() {
  const { play } = useAudio();
  const [method, setMethod] = useState<"email" | "sms">("email");
  const [email, setEmail] = useState("kalpana@kalpanaflix.app");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "verify" | "done">("request");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    play("click");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "request", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        play("error");
        setError(data.error || "Unable to send reset code.");
        return;
      }
      play("notification");
      setMessage(data.message);
      setStep("verify");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    play("click");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "reset", email, code, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        play("error");
        setError(data.error || "Could not update password.");
        return;
      }
      play("success");
      setMessage(data.message);
      setStep("done");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen nf-auth-bg flex flex-col">
      <header className="h-[88px] border-b border-white/10">
        <div className="max-w-[1200px] mx-auto h-full px-6 md:px-10 flex items-center justify-between">
          <Link href="/" onClick={() => play("nav")}>
            <BrandLogo size="lg" className="h-8 sm:h-10" />
          </Link>
          <Link
            href="/login"
            onClick={() => play("nav")}
            className="text-sm font-semibold text-white hover:underline"
          >
            Back to Sign In
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[460px] bg-[#141414]/95 border border-white/15 rounded-lg p-8 shadow-2xl">
          <h1 className="text-3xl font-bold mb-2">
            Update password, email or phone
          </h1>

          {error && (
            <div className="my-4 p-3 rounded bg-[#e87c03]/15 border border-[#e87c03]/60 text-sm text-[#ffd5a6] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#e87c03]" />
              <span>{error}</span>
            </div>
          )}

          {step === "request" && (
            <form onSubmit={handleRequest} className="space-y-5 mt-4">
              <p className="text-sm text-[#b3b3b3]">
                How would you like to reset your password?
              </p>

              <div className="space-y-2.5 text-sm">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="method"
                    checked={method === "email"}
                    onChange={() => {
                      setMethod("email");
                      play("click");
                    }}
                    className="accent-[#E50914] w-4 h-4"
                  />
                  Email
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="method"
                    checked={method === "sms"}
                    onChange={() => {
                      setMethod("sms");
                      play("click");
                    }}
                    className="accent-[#E50914] w-4 h-4"
                  />
                  Text Message (SMS)
                </label>
              </div>

              <p className="text-xs text-[#999]">
                {method === "email"
                  ? "We will provide a demo verification code to reset your password."
                  : "Enter the email linked to your account to receive a demo reset code."}
              </p>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-[50px] px-4 rounded bg-[#1f1f1f] border border-white/30 text-white placeholder:text-[#808080] focus:outline-none focus:ring-2 focus:ring-white"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[48px] rounded bg-[#E50914] hover:bg-[#c11119] text-white font-semibold transition-colors"
              >
                {loading ? "Sending..." : "Email Me Reset Code"}
              </button>
            </form>
          )}

          {step === "verify" && (
            <form onSubmit={handleReset} className="space-y-4 mt-4">
              {message && (
                <div className="p-3 rounded bg-white/10 border border-white/20 text-xs text-white/90">
                  {message}
                </div>
              )}
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Verification code (040127)"
                className="w-full h-[50px] px-4 rounded bg-[#1f1f1f] border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-white"
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (6+ characters)"
                className="w-full h-[50px] px-4 rounded bg-[#1f1f1f] border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-white"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full h-[48px] rounded bg-[#E50914] hover:bg-[#c11119] text-white font-semibold transition-colors"
              >
                {loading ? "Updating..." : "Save New Password"}
              </button>
            </form>
          )}

          {step === "done" && (
            <div className="mt-6 space-y-5 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#46d369] mx-auto" />
              <p className="text-sm text-white/90">{message}</p>
              <Link
                href="/login"
                onClick={() => play("nav")}
                className="block w-full h-[48px] leading-[48px] rounded bg-[#E50914] hover:bg-[#c11119] text-white font-semibold"
              >
                Sign In Now
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer variant="auth" />
    </div>
  );
}
