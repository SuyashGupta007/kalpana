import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-28 pb-20 space-y-6 text-[#d4d4d4] leading-relaxed">
        <h1 className="text-4xl font-bold text-white">Cookie Preferences</h1>
        <p>
          KALPANAFLIX uses two strictly essential functional cookies:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <code className="text-white">kalpanaflix_session</code> — HTTP-only signed session cookie for authentication.
          </li>
          <li>
            <code className="text-white">kalpanaflix_profile</code> — Remembers your currently active viewer profile.
          </li>
        </ul>
        <p>
          Audio volume and mute settings are persisted in <code className="text-white">localStorage</code> for instant client responsiveness. No advertising or analytics cookies are used.
        </p>
        <Link href="/account#audio" className="inline-block text-[#E50914] underline">
          Manage Audio Preferences
        </Link>
      </main>
      <Footer variant="browse" />
    </div>
  );
}
