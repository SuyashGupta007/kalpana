import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const AUDIO_EXTS = new Set([".mp3", ".m4a", ".wav", ".ogg", ".aac", ".flac"]);

export async function GET() {
  try {
    const musicDir = path.join(process.cwd(), "public", "media", "music");
    if (!fs.existsSync(musicDir)) {
      fs.mkdirSync(musicDir, { recursive: true });
      return NextResponse.json({ tracks: [] });
    }
    const files = fs
      .readdirSync(musicDir)
      .filter((f) => AUDIO_EXTS.has(path.extname(f).toLowerCase()))
      .sort();

    const tracks = files.map((file) => ({
      id: `local-${file}`,
      title: path.basename(file, path.extname(file)).replace(/[-_]+/g, " "),
      url: `/api/music/${encodeURIComponent(file)}`,
      source: "folder",
    }));

    return NextResponse.json({ tracks });
  } catch {
    return NextResponse.json({ tracks: [] });
  }
}
