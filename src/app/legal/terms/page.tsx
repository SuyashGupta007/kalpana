import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#141414] text-white">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-28 pb-20 space-y-6 text-[#d4d4d4] leading-relaxed">
        <h1 className="text-4xl font-bold text-white">Terms of Use</h1>
        <p>
          KALPANAFLIX uses original branding, custom Web Audio API sound synthesis,
          and authorized personal photography. It is not affiliated with, endorsed
          by, or connected to Netflix, Inc.
        </p>
        <p>
          Membership pricing tiers displayed in the registration flow (₹149–₹649)
          are illustrative showcase values only; no real financial transaction is
          ever processed.
        </p>
        <Link href="/browse" className="inline-block text-[#E50914] underline">
          Return to KALPANAFLIX Home
        </Link>
      </main>
      <Footer variant="browse" />
    </div>
  );
}
