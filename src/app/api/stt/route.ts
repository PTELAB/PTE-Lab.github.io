import { NextRequest, NextResponse } from "next/server";
import { loadSettings } from "@/lib/server/app";
import { whisperTranscribe, tmpAudioPath, cleanupFile } from "@/lib/audio/bridges";
import fs from "fs";

export const dynamic = "force-dynamic";
export const maxDuration = 200;

// POST multipart/form-data: { audio: Blob }
// Uses local whisper.cpp when configured; otherwise returns 501 so the client
// falls back to the browser's Web Speech API automatically.
export async function POST(req: NextRequest) {
  const s = loadSettings();
  if (!s.whisperBin || !s.whisperModel) {
    return NextResponse.json({ error: "whisper_not_configured", hint: "Set the whisper.cpp binary and model path in Settings → AI & Audio." }, { status: 501 });
  }
  if (!fs.existsSync(s.whisperBin)) {
    return NextResponse.json({ error: "whisper_bin_missing", hint: `Binary not found at ${s.whisperBin}` }, { status: 501 });
  }
  if (!fs.existsSync(s.whisperModel)) {
    return NextResponse.json({ error: "whisper_model_missing", hint: `Model not found at ${s.whisperModel}` }, { status: 501 });
  }

  const form = await req.formData();
  const audio = form.get("audio") as File | null;
  if (!audio) return NextResponse.json({ error: "audio file required" }, { status: 400 });

  // whisper.cpp needs 16kHz WAV; browsers record webm. Convert with ffmpeg if present.
  const ext = (audio.name || "rec.webm").split(".").pop() || "webm";
  const rawPath = tmpAudioPath(ext);
  const wavPath = tmpAudioPath("wav");
  try {
    fs.writeFileSync(rawPath, Buffer.from(await audio.arrayBuffer()));
    let toTranscribe = rawPath;
    if (ext !== "wav") {
      const { execFile } = await import("child_process");
      const ok = await new Promise<boolean>((resolve) => {
        const p = (execFile as any)("ffmpeg", ["-y", "-i", rawPath, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wavPath], { windowsHide: true }, (err: any) => resolve(!err));
        if (p === undefined) resolve(false);
      });
      if (ok && fs.existsSync(wavPath)) toTranscribe = wavPath;
      else {
        // try passing the raw file straight to whisper (some builds accept it)
        const r = await whisperTranscribe(rawPath, s.whisperBin, s.whisperModel);
        if (r.ok && r.text) return NextResponse.json({ transcript: r.text, engine: "whisper.cpp" });
        return NextResponse.json({ error: "ffmpeg_missing", hint: "Install ffmpeg (needed to convert browser audio to WAV for whisper.cpp)." }, { status: 501 });
      }
    }
    const r = await whisperTranscribe(toTranscribe, s.whisperBin, s.whisperModel);
    if (r.ok && typeof r.text === "string") return NextResponse.json({ transcript: r.text, engine: "whisper.cpp" });
    return NextResponse.json({ error: r.error ?? "whisper failed" }, { status: 500 });
  } finally {
    cleanupFile(rawPath);
    cleanupFile(wavPath);
  }
}
