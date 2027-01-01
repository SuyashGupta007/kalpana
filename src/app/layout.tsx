import type { Metadata } from "next";
import "./globals.css";
import { AudioProvider } from "@/components/AudioProvider";
import { AppProvider } from "@/components/AppProvider";
import { ContentModal } from "@/components/ContentModal";

export const metadata: Metadata = {
  title: "KALPANAFLIX — Watch Stories, Reels & Memories",
  description:
    "A cinematic Netflix-style streaming experience featuring curated memories and stories from @kalpana_0401_.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-black text-white antialiased selection:bg-[#E50914] selection:text-white">
        <AudioProvider>
          <AppProvider>
            {children}
            <ContentModal />
          </AppProvider>
        </AudioProvider>
      </body>
    </html>
  );
}
