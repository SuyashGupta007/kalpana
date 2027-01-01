"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col items-center justify-center px-6 text-center gap-5">
      <BrandLogo size="lg" />
      <h1 className="text-3xl sm:text-5xl font-bold">Something went wrong</h1>
      <p className="text-sm text-[#b3b3b3] max-w-md">
        {error.message || "An unexpected playback or rendering error occurred."}
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="px-6 py-2.5 rounded bg-[#E50914] text-white font-semibold hover:bg-[#c11119]"
        >
          Try Again
        </button>
        <Link
          href="/browse"
          className="px-6 py-2.5 rounded border border-white/30 hover:border-white font-semibold"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
