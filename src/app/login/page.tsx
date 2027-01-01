"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, EyeOff, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Footer } from "@/components/Footer";
import { useAudio } from "@/components/AudioProvider";
import { useApp } from "@/components/AppProvider";

export default function LoginPage() {
  const router = useRouter();
  const { play } = useAudio();
  const { setUser } = useApp();

  const [email, setEmail] = useState("kalpana@kalpanaflix.app");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    play("click");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();
      if (!res.ok) {
        play("error");
        setError(data.error || "Sign in failed.");
        return;
      }
      play("profileSelect");
      setUser(data.user);
      router.push("/profiles");
    } catch {
      play("error");
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setEmail("kalpana@kalpanaflix.app");
    setPassword("kalpanaflix123");
    setSubmitting(true);
    play("click");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "kalpana@kalpanaflix.app",
          password: "kalpanaflix123",
          remember: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        play("profileSelect");
        setUser(data.user);
        router.push("/profiles");
      } else {
        setError(data.error || "Demo login failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen nf-auth-bg flex flex-col">
      {/* Header matching netflix.com/in/login (~92px height) */}
      <header className="h-[88px] sm:h-[92px] border-b border-white/5">
        <div className="max-w-[1200px] mx-auto h-full px-6 md:px-10 flex items-center justify-between">
          <Link href="/" onClick={() => play("nav")} aria-label="KALPANAFLIX Home">
            <BrandLogo size="lg" className="h-8 sm:h-10" />
          </Link>
          <Link
            href="/signup"
            onClick={() => play("nav")}
            className="text-sm font-medium text-white/85 hover:text-white transition-colors"
          >
            New here? Create account
          </Link>
        </div>
      </header>

      {/* Centered identifier + password form (440px inner column matching Netflix) */}
      <main className="flex-1 flex items-start sm:items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-[440px]">
          <h1 className="text-[32px] font-bold tracking-tight text-white mb-2 leading-tight">
            Sign In
          </h1>
          <p className="text-[16px] text-[#b3b3b3] mb-7">
            Enter your info to sign in to Kalpana&apos;s streaming archive.
          </p>

          {error && (
            <div className="mb-5 p-3.5 rounded bg-[#e87c03]/15 border border-[#e87c03]/60 text-sm text-[#ffd5a6] flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#e87c03]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=" "
                className="nf-floating-input peer w-full h-[56px] px-4 pt-4 pb-1 rounded bg-[#161616]/80 border border-white/40 text-white text-base focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
              />
              <label
                htmlFor="login-email"
                className="nf-floating-label pointer-events-none absolute left-4 top-4 text-[#b3b3b3] text-base origin-left transition-all duration-150"
              >
                Email or mobile number
              </label>
            </div>

            <div className="relative">
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=" "
                className="nf-floating-input peer w-full h-[56px] pl-4 pr-12 pt-4 pb-1 rounded bg-[#161616]/80 border border-white/40 text-white text-base focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
              />
              <label
                htmlFor="login-password"
                className="nf-floating-label pointer-events-none absolute left-4 top-4 text-[#b3b3b3] text-base origin-left transition-all duration-150"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowPass((v) => !v);
                  play("click");
                }}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#b3b3b3] hover:text-white p-1"
              >
                {showPass ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[48px] rounded bg-[#E50914] hover:bg-[#c11119] active:bg-[#99161d] disabled:opacity-60 text-white text-base font-semibold transition-colors"
            >
              {submitting ? "Signing In..." : "Continue"}
            </button>

            <div className="text-center text-sm text-[#808080] py-1">OR</div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="w-full h-[46px] rounded bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors border border-white/15"
            >
              One-Click Demo: Enter Kalpana&apos;s Space
            </button>

            <div className="flex items-center justify-between pt-2 text-sm">
              <label className="inline-flex items-center gap-2 text-[#e5e5e5] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => {
                    setRemember(e.target.checked);
                    play("click");
                  }}
                  className="w-4 h-4 accent-white rounded"
                />
                Remember me
              </label>
              <Link
                href="/forgot-password"
                onClick={() => play("nav")}
                className="text-white/90 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </form>

          {/* Expandable Get Help (matching netflix.com/in/login) */}
          <div className="mt-7 pt-5 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setHelpOpen((v) => !v);
                play(helpOpen ? "menuClose" : "menuOpen");
              }}
              className="inline-flex items-center gap-1.5 text-sm text-white/90 hover:underline"
            >
              Get Help
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  helpOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {helpOpen && (
              <div className="mt-3 space-y-2 text-sm text-[#b3b3b3]">
                <p>
                  <Link
                    href="/forgot-password"
                    className="underline hover:text-white"
                  >
                    Forgot email or mobile number?
                  </Link>
                </p>
                <p>
                  <Link href="/help" className="underline hover:text-white">
                    Learn more about sign-in
                  </Link>
                </p>
                <p className="text-xs text-[#808080] pt-1">
                  Demo credentials: <code className="text-white/90">kalpana@kalpanaflix.app</code> / <code className="text-white/90">kalpanaflix123</code>
                </p>
              </div>
            )}
          </div>

          <p className="mt-6 text-[13px] text-[#808080] leading-relaxed">
            New to KALPANAFLIX?{" "}
            <Link
              href="/signup"
              onClick={() => play("nav")}
              className="text-white font-semibold hover:underline"
            >
              Sign up now
            </Link>
            .
          </p>
          <p className="mt-3 text-[12px] text-[#737373] leading-relaxed">
            Demo sessions are secured with signed HTTP-only cookies and backed by
            MongoDB when configured (with automatic local JSON persistence).
          </p>
        </div>
      </main>

      <Footer variant="auth" />
    </div>
  );
}
