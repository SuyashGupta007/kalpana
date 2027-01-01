import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const MIME_MAP: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".aac": "audio/aac",
  ".flac": "audio/flac",
};

export async function GET(
  req: Request,
  context: { params: Promise<{ file: string }> }
) {
  try {
    const { file } = await context.params;
    const safeName = path.basename(decodeURIComponent(file));
    const ext = path.extname(safeName).toLowerCase();
    const mime = MIME_MAP[ext];
    if (!mime) {
      return NextResponse.json({ error: "Unsupported audio format" }, { status: 400 });
    }

    const fullPath = path.join(process.cwd(), "public", "media", "music", safeName);
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: "Track not found" }, { status: 404 });
    }

    const stat = fs.statSync(fullPath);
    const total = stat.size;
    const range = req.headers.get("range");

    if (range) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
        if (start >= total || start > end) {
          return new NextResponse(null, {
            status: 416,
            headers: { "Content-Range": `bytes */${total}` },
          });
        }
        const chunkSize = end - start + 1;
        const fd = fs.openSync(fullPath, "r");
        const buf = Buffer.alloc(chunkSize);
        fs.readSync(fd, buf, 0, chunkSize, start);
        fs.closeSync(fd);

        return new NextResponse(buf, {
          status: 206,
          headers: {
            "Content-Type": mime,
            "Content-Length": String(chunkSize),
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }
    }

    const buffer = fs.readFileSync(fullPath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Length": String(total),
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to read track" }, { status: 500 });
  }
}
