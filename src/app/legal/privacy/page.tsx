import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-28 pb-20 space-y-6 text-[#d4d4d4] leading-relaxed">
        <h1 className="text-4xl font-bold text-white">Privacy Statement</h1>
        <p>
          KALPANAFLIX is an original personal streaming showcase. Account profiles,
          My List selections, likes, watch progress, and audio preferences are
          stored solely in your configured MongoDB database or local JSON file
          (<code className="text-white">data/kalpanaflix-db.json</code>).
        </p>
        <p>
          Authorized photos from{" "}
          <a
            href="https://www.instagram.com/kalpana_0401_/"
            className="text-white underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            @kalpana_0401_
          </a>{" "}
          are served locally from <code className="text-white">public/media/</code> so
          third-party trackers and hotlink requests are minimized.
        </p>
        <Link href="/browse" className="inline-block text-[#E50914] underline">
          Return to KALPANAFLIX Home
        </Link>
      </main>
      <Footer variant="browse" />
    </div>
  );
}
