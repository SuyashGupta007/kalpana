import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col overflow-hidden">
      <img
        src="/media/wide/post-02.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/80" />

      <header className="relative z-10 h-[72px] px-8 flex items-center">
        <Link href="/browse">
          <BrandLogo size="sm" className="h-7" />
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-2xl mx-auto">
        <h1 className="text-5xl sm:text-7xl font-black tracking-tight mb-5">
          Lost your way?
        </h1>
        <p className="text-lg sm:text-2xl text-white/85 mb-8 leading-relaxed">
          Sorry, we can&apos;t find that page. You&apos;ll find lots to explore on
          the home page.
        </p>
        <Link
          href="/browse"
          className="px-8 py-3 rounded bg-white text-black font-bold text-base hover:bg-white/85 transition-colors mb-10"
        >
          KALPANAFLIX Home
        </Link>
        <p className="text-base border-l-2 border-[#E50914] pl-3 text-white/75">
          Error Code <strong className="text-white">NSES-404</strong>
        </p>
      </main>
    </div>
  );
}
