"use client";

import * as React from "react";
import { Mic, Square, Check, Type, Loader2, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// RecorderPanel — microphone recording with live canvas waveform + timer.
// Transcription path (first that works):
//   1. local whisper.cpp via POST /api/stt (blob upload)
//   2. browser Web Speech API (live, during recording)
//   3. manual typing fallback
// NEVER blocks: answer can always be saved.
// ---------------------------------------------------------------------------

type Phase = "idle" | "preparing" | "recording" | "review" | "done";

export interface RecordingResult {
  transcript: string;
  seconds: number;
  words: number;
  engine: "whisper" | "browser" | "manual";
  blob?: Blob;
}

function useMicLevel(active: boolean, canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  React.useEffect(() => {
    if (!active) return;
    let ctx: AudioContext | null = null;
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        ctx = new AudioContext();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const draw = () => {
          if (stopped) return;
          analyser.getByteFrequencyData(data);
          const canvas = canvasRef.current;
          if (canvas) {
            const c = canvas.getContext("2d");
            const W = canvas.width, H = canvas.height;
            if (c) {
              c.clearRect(0, 0, W, H);
              const bars = 48, step = Math.floor(data.length / bars), bw = W / bars;
              for (let i = 0; i < bars; i++) {
                const v = data[i * step] / 255;
                const h = Math.max(3, v * H);
                c.fillStyle = `rgba(139,92,246,${0.35 + v * 0.6})`;
                c.beginPath();
                c.roundRect(i * bw + 1, (H - h) / 2, bw - 2, h, 3);
                c.fill();
              }
            }
          }
          raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
      } catch { /* mic denied — timer still runs */ }
    })();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach(t => t.stop());
      ctx?.close().catch(() => {});
      const canvas = canvasRef.current;
      const c = canvas?.getContext("2d");
      if (canvas && c) c.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, canvasRef]);
}

// Web Speech API live recognition (Chrome/Edge on Windows support this)
function useLiveTranscription(active: boolean) {
  const [transcript, setTranscript] = React.useState("");
  const recRef = React.useRef<any>(null);
  React.useEffect(() => {
    if (!active) return;
    setTranscript("");
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    try {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";
      let final = "";
      rec.onresult = (e: any) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) final += e.results[i][0].transcript + " ";
          else interim += e.results[i][0].transcript;
        }
        setTranscript((final + interim).trim());
      };
      rec.start();
      recRef.current = rec;
    } catch { }
    return () => { try { recRef.current?.stop(); } catch { } recRef.current = null; };
  }, [active]);
  return transcript;
}

export function RecorderPanel({
  prepareSec = 0, maxSec = 40, onSaved, compact = false, hint,
}: {
  prepareSec?: number; maxSec?: number; onSaved: (r: RecordingResult) => void; compact?: boolean; hint?: string;
}) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [countdown, setCountdown] = React.useState(prepareSec);
  const [elapsed, setElapsed] = React.useState(0);
  const [transcribing, setTranscribing] = React.useState(false);
  const [transcript, setTranscript] = React.useState("");
  const [engine, setEngine] = React.useState<RecordingResult["engine"] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [manualOpen, setManualOpen] = React.useState(false);

  const mediaRef = React.useRef<MediaRecorder | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);
  const blobRef = React.useRef<Blob | null>(null);
  const playbackRef = React.useRef<HTMLAudioElement | null>(null);
  const [playingBack, setPlayingBack] = React.useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const live = useLiveTranscription(phase === "recording");
  useMicLevel(phase === "recording", canvasRef);

  // preparation countdown
  React.useEffect(() => {
    if (phase !== "preparing" || countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown]);
  React.useEffect(() => {
    if (phase === "preparing" && countdown <= 0) beginRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown, phase]);

  // recording timer
  React.useEffect(() => {
    if (phase !== "recording") return;
    const t = setInterval(() => setElapsed(e => e + 0.1), 100);
    return () => clearInterval(t);
  }, [phase]);
  React.useEffect(() => {
    if (phase === "recording" && elapsed >= maxSec) stopRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, phase]);

  const startPreparation = () => {
    setError(null); setTranscript(""); setEngine(null); setManualOpen(false);
    blobRef.current = null;
    if (prepareSec > 0) { setPhase("preparing"); setCountdown(prepareSec); }
    else beginRecording();
  };

  async function beginRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      rec.ondataavailable = e => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        blobRef.current = new Blob(chunksRef.current, { type: mime || "audio/webm" });
        void finishRecording();
      };
      rec.start(200);
      mediaRef.current = rec;
      setElapsed(0);
      setPhase("recording");
    } catch {
      setError("Microphone unavailable — you can type your answer instead.");
      setManualOpen(true);
      setPhase("review");
    }
  }

  function stopRecording() {
    try { mediaRef.current?.stop(); } catch { finishRecording(); }
    setPhase("review");
  }

  async function finishRecording() {
    const blob = blobRef.current;
    const seconds = Math.round(elapsed);
    if (!blob || blob.size === 0) {
      if (live) {
        setTranscript(live); setEngine("browser"); setPhase("done");
        onSaved({ transcript: live, seconds, words: live.split(/\s+/).filter(Boolean).length, engine: "browser" });
      } else { setPhase("review"); setManualOpen(true); }
      return;
    }
    // try whisper.cpp first
    setTranscribing(true);
    try {
      const fd = new FormData();
      fd.append("audio", blob, "rec.webm");
      const r = await fetch("/api/stt", { method: "POST", body: fd });
      if (r.ok) {
        const j = await r.json();
        setTranscript(j.transcript || ""); setEngine("whisper");
        setTranscribing(false); setPhase("done");
        onSaved({ transcript: j.transcript || "", seconds, words: (j.transcript || "").split(/\s+/).filter(Boolean).length, engine: "whisper", blob });
        return;
      }
    } catch { /* fall through */ }
    setTranscribing(false);
    if (live && live.length > 3) {
      setTranscript(live); setEngine("browser"); setPhase("done");
      onSaved({ transcript: live, seconds, words: live.split(/\s+/).filter(Boolean).length, engine: "browser", blob });
    } else {
      setPhase("review");
      setManualOpen(true);
    }
  }

  const playBack = () => {
    if (playingBack) { playbackRef.current?.pause(); setPlayingBack(false); return; }
    if (blobRef.current) {
      const a = new Audio(URL.createObjectURL(blobRef.current));
      playbackRef.current = a;
      a.onended = () => setPlayingBack(false);
      a.play(); setPlayingBack(true);
    }
  };

  const saveManual = () => {
    setEngine("manual"); setPhase("done");
    onSaved({ transcript, seconds: Math.round(elapsed), words: transcript.split(/\s+/).filter(Boolean).length, engine: "manual" });
  };

  const mm = Math.floor(Math.max(0, elapsed) / 60), ss = Math.floor(Math.max(0, elapsed) % 60);
  const recording = phase === "recording";
  const timeLeft = Math.max(0, maxSec - elapsed);

  return (
    <div className={cn("rounded-2xl border bg-card", compact ? "p-3" : "p-4")}>
      {/* status row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            recording ? "bg-rose-500/15 text-rose-400" : phase === "done" ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground")}>
            {recording && <span className="relative flex h-2 w-2"><span className="absolute h-2 w-2 rounded-full bg-rose-400 animate-ping" /><span className="h-2 w-2 rounded-full bg-rose-500" /></span>}
            {recording ? `REC ${mm}:${String(ss).padStart(2, "0")} · ${Math.ceil(timeLeft)}s left` : phase === "preparing" ? `Prepare… ${countdown}s` : phase === "done" ? `Recorded ${Math.round(elapsed)}s · ${engine}` : phase === "review" ? "Review" : "Ready"}
          </span>
          {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
        </div>
        <div className="flex items-center gap-2">
          {phase === "idle" && <Button size="sm" variant="accent" onClick={startPreparation}><Mic className="h-3.5 w-3.5" />{prepareSec > 0 ? `Start (${prepareSec}s prep)` : "Start recording"}</Button>}
          {phase === "preparing" && <Button size="sm" variant="outline" onClick={() => { setPhase("idle"); }}>Cancel</Button>}
          {recording && <Button size="sm" variant="destructive" onClick={stopRecording}><Square className="h-3.5 w-3.5" /> Stop</Button>}
          {phase === "done" && <Button size="sm" variant="outline" onClick={startPreparation}><RotateIcon /> Re-record</Button>}
          {phase === "review" && blobRef.current && <Button size="sm" variant="outline" onClick={playBack}>{playingBack ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} Play back</Button>}
        </div>
      </div>

      {/* waveform */}
      <div className="mt-3">
        <canvas ref={canvasRef} width={720} height={64} className={cn("w-full rounded-lg bg-muted/50", !recording && "opacity-50")} />
        {!recording && phase === "idle" && (
          <p className="mt-2 text-center text-[11px] text-muted-foreground">Allow microphone access when your browser asks. Everything is processed on your machine.</p>
        )}
      </div>

      {error && <p className="mt-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}
      {transcribing && (
        <p className="mt-2 inline-flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Transcribing with whisper.cpp…</p>
      )}

      {/* transcript */}
      {(phase === "done" || manualOpen) && !transcribing && (
        <div className="mt-3 rounded-xl border bg-muted/40 p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your transcript {engine && <span className="text-accent">({engine === "whisper" ? "whisper.cpp" : engine === "browser" ? "browser speech" : "manual"})</span>}</p>
            <button className="inline-flex items-center gap-1 text-xs text-accent hover:underline" onClick={() => setManualOpen(m => !m)}><Type className="h-3 w-3" />{manualOpen ? "Hide" : "Edit"}</button>
          </div>
          {manualOpen ? (
            <div className="mt-2 space-y-2">
              <Textarea value={transcript} onChange={e => setTranscript(e.target.value)} rows={3} placeholder="Type or correct what you said…" className="bg-background" />
              <Button size="sm" variant="accent" onClick={saveManual}><Check className="h-3.5 w-3.5" /> Save transcript</Button>
            </div>
          ) : (
            <p className="mt-1.5 text-sm leading-relaxed">{transcript || <span className="italic text-muted-foreground">No speech detected — click Edit to type your answer.</span>}</p>
          )}
        </div>
      )}
    </div>
  );
}

function RotateIcon() {
  return <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M3 21v-5h5" /></svg>;
}
