// ---------------------------------------------------------------------------
// PTE LAB — Audio bridges to local Whisper.cpp (speech-to-text)
// and Piper (text-to-speech). Both are OPTIONAL: the app detects them at
// runtime and falls back to browser Web Speech / SpeechSynthesis.
// ---------------------------------------------------------------------------

import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";

function run(bin: string, args: string[], timeoutMs = 120_000, stdin?: string): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    let done = false;
    const child = spawn(bin, args, { windowsHide: true });
    let stdout = "", stderr = "";
    if (stdin !== undefined) {
      child.stdin.on("error", () => { /* ignore broken pipe */ });
      child.stdin.write(stdin);
      child.stdin.end();
    }
    child.stdout.on("data", d => { stdout += d; });
    child.stderr.on("data", d => { stderr += d; });
    child.on("error", (e) => { if (!done) { done = true; resolve({ code: -1, stdout, stderr: String(e) }); } });
    child.on("close", (code) => { if (!done) { done = true; resolve({ code: code ?? -1, stdout, stderr }); } });
    setTimeout(() => { if (!done) { done = true; try { child.kill(); } catch {} resolve({ code: -1, stdout, stderr: "timeout" }); } }, timeoutMs);
  });
}

// ------------------------------------------------------------------ Whisper
// Requires whisper.cpp's CLI (whisper-cli or main) + a ggml model.
// Configure both in Settings → AI & Audio.

export async function whisperTranscribe(audioPath: string, bin: string, model: string): Promise<{ ok: boolean; text?: string; error?: string }> {
  if (!bin || !model) return { ok: false, error: "Whisper not configured" };
  const r = await run(bin, ["-m", model, "-f", audioPath, "-nt", "-np"], 180_000);
  if (r.code !== 0) return { ok: false, error: (r.stderr || r.stdout || "whisper failed").slice(0, 300) };
  const text = r.stdout.replace(/\[[^\]]*\]/g, "").trim();
  return { ok: true, text };
}

// ------------------------------------------------------------------ Piper
// Requires piper.exe (or the piper binary) + an ONNX voice.
// `echo "text" | piper --model voice.onnx --output_file out.wav`

export async function piperSynthesize(text: string, bin: string, voice: string, outDir: string): Promise<{ ok: boolean; file?: string; error?: string }> {
  if (!bin || !voice) return { ok: false, error: "Piper not configured" };
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `tts-${crypto.randomUUID()}.wav`);
  // Piper CLI versions differ in flag style (underscore vs dash) — try both.
  const variants = [
    ["--model", voice, "--output_file", file],
    ["--model", voice, "--output-file", file],
    ["-m", voice, "-f", file],
  ];
  let lastErr = "";
  for (const args of variants) {
    const r = await run(bin, args, 120_000, text);
    if (r.code === 0 && fs.existsSync(file) && fs.statSync(file).size > 0) return { ok: true, file };
    lastErr = (r.stderr || r.stdout || "").slice(0, 300);
  }
  return { ok: false, error: lastErr || "piper failed" };
}

export function tmpAudioPath(ext = "webm"): string {
  const dir = path.join(os.tmpdir(), "ptelab");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `rec-${crypto.randomUUID()}.${ext}`);
}

export function cleanupFile(p: string) {
  try { if (fs.existsSync(p)) fs.unlinkSync(p); } catch { /* ignore */ }
}

export function isWindows(): boolean { return process.platform === "win32"; }
export function isMac(): boolean { return process.platform === "darwin"; }
