import { NextRequest, NextResponse } from "next/server";
import { loadSettings } from "@/lib/server/app";
import { piperSynthesize } from "@/lib/audio/bridges";
import path from "path";

export const dynamic = "force-dynamic";
export const maxDuration = 200;

// GET /api/tts?text=...
// Uses local Piper for natural offline speech; if not configured returns 501
// so the client falls back to the browser SpeechSynthesis API.
export async function GET(req: NextRequest) {
  const text = req.nextUrl.searchParams.get("text") ?? "";
  if (!text.trim()) return NextResponse.json({ error: "text required" }, { status: 400 });
  const s = loadSettings();
  if (!s.piperBin || !s.piperVoice) {
    return NextResponse.json({ error: "piper_not_configured", hint: "Set the Piper binary and voice (.onnx) path in Settings → AI & Audio." }, { status: 501 });
  }
  const out = await piperSynthesize(text.slice(0, 2000), s.piperBin, s.piperVoice, path.join(process.cwd(), "data", "tts"));
  if (!out.ok) return NextResponse.json({ error: out.error }, { status: 500 });
  const { readFile, unlink } = await import("fs/promises");
  const buf = await readFile(out.file!);
  try { await unlink(out.file!); } catch { /* ignore */ }
  return new NextResponse(new Uint8Array(buf), {
    headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
  });
}
