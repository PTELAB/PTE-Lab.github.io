"use client";

import * as React from "react";
import { Play, Pause, RotateCcw, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// AudioPlayer — plays exam audio via local Piper (server /api/tts) or falls
// back to the browser's built-in SpeechSynthesis. Shows waveform, progress
// and a replay button. NEVER blocks the exam if audio engines are missing.
// ---------------------------------------------------------------------------

export function AudioPlayer({
  text, label, autoPlay = false, onEnded, maxPlays = 3, compact = false,
}: {
  text: string; label?: string; autoPlay?: boolean; onEnded?: () => void; maxPlays?: number; compact?: boolean;
}) {
  const [engine, setEngine] = React.useState<"piper" | "browser" | "loading">("loading");
  const [playing, setPlaying] = React.useState(false);
  const [plays, setPlays] = React.useState(0);
  const [progress, setProgress] = React.useState(0);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const wavesRef = React.useRef<HTMLDivElement>(null);
  const wsRef = React.useRef<any>(null);
  const startedRef = React.useRef(false);

  const stop = React.useCallback(() => {
    setPlaying(false);
    setProgress(0);
    try { wsRef.current?.stop(); } catch { }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    if (engine === "browser" && typeof window !== "undefined") window.speechSynthesis.cancel();
  }, [engine]);

  const play = React.useCallback(async () => {
    if (plays >= maxPlays) return;
    stop();
    setPlays(p => p + 1);
    setPlaying(true);

    if (engine === "piper") {
      try { wsRef.current?.play(); return; } catch { }
    }
    if (engine === "browser" && typeof window !== "undefined") {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      u.onend = () => { setPlaying(false); setProgress(0); onEnded?.(); };
      u.onerror = () => { setPlaying(false); };
      // fake progress
      const words = text.split(" ").length;
      const dur = Math.max(3, words / 2.4);
      const t0 = Date.now();
      const iv = setInterval(() => {
        const p = Math.min(1, (Date.now() - t0) / (dur * 1000));
        setProgress(p);
        if (p >= 1) clearInterval(iv);
      }, 120);
      window.speechSynthesis.speak(u);
    }
  }, [engine, maxPlays, onEnded, plays, stop, text]);

  // Try Piper first; fall back to browser TTS
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`/api/tts?text=${encodeURIComponent(text)}`, { method: "GET" });
        if (r.ok && (r.headers.get("content-type") || "").includes("audio")) {
          const blob = await r.blob();
          const url = URL.createObjectURL(blob);
          if (cancelled) { URL.revokeObjectURL(url); return; }
          const audio = new Audio(url);
          audioRef.current = audio;
          const WaveSurfer = (await import("wavesurfer.js")).default;
          const ws = WaveSurfer.create({ container: wavesRef.current!, height: 44, waveColor: "rgba(139,92,246,0.35)", progressColor: "#8b5cf6", cursorWidth: 0, barWidth: 3, barGap: 2, barRadius: 3, normalize: true, url });
          ws.on("finish", () => { setPlaying(false); setProgress(0); onEnded?.(); });
          ws.on("timeupdate", t => { if (ws.getDuration()) setProgress(t / ws.getDuration()); });
          wsRef.current = ws;
          setEngine("piper");
          return;
        }
      } catch { /* fall through */ }
      if (!cancelled) setEngine("browser");
    })();
    return () => {
      cancelled = true;
      try { wsRef.current?.destroy(); } catch { }
      if (audioRef.current) audioRef.current.pause();
      if (typeof window !== "undefined") window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  React.useEffect(() => {
    if (autoPlay && engine !== "loading" && !startedRef.current) {
      startedRef.current = true;
      play();
    }
  }, [autoPlay, engine, play]);

  const bars = Array.from({ length: 36 }, (_, i) => i);
  const remaining = maxPlays - plays;

  return (
    <div className={cn("rounded-2xl border bg-muted/40 p-4", compact && "p-3")}>
      <div className="flex items-center gap-3">
        <button
          onClick={() => (playing ? (engine === "piper" ? (wsRef.current?.isPlaying() ? wsRef.current.pause() : wsRef.current.play()).then((p: any) => setPlaying(!!p)) : stop()) : play())}
          disabled={remaining <= 0 || engine === "loading"}
          className={cn("relative grid h-12 w-12 shrink-0 place-items-center rounded-full text-white transition-all",
            playing ? "bg-rose-500 shadow-glow-sm" : "bg-gradient-to-br from-violet-500 to-sky-500 shadow-glow-sm hover:scale-105",
            (remaining <= 0 || engine === "loading") && "opacity-40 pointer-events-none")}
          aria-label={playing ? "Pause" : "Play"}>
          {playing && <span className="absolute inset-0 rounded-full border-2 border-violet-400/60 animate-pulse-ring" />}
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
        </button>

        {/* waveform */}
        <div className="relative h-11 flex-1 overflow-hidden rounded-lg">
          <div ref={wavesRef} className="absolute inset-0" />
          {engine === "browser" && (
            <div className="absolute inset-0 flex items-center justify-center gap-[3px]">
              {bars.map(i => (
                <span key={i}
                  className={cn("w-[3px] rounded-full bg-violet-400/80 transition-all", playing ? "animate-wave" : "opacity-30")}
                  style={{ height: `${10 + Math.abs(Math.sin(i * 1.7)) * 26}px`, animationDelay: `${(i % 8) * 0.09}s`, transform: playing ? undefined : `scaleY(0.4)` }} />
              ))}
            </div>
          )}
          {engine === "loading" && (
            <div className="absolute inset-0 flex items-center px-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted"><div className="h-full w-1/3 rounded-full shimmer" /></div>
            </div>
          )}
          {engine === "browser" && playing && (
            <div className="absolute inset-x-0 top-0 h-0.5 bg-accent/80" style={{ width: `${progress * 100}%` }} />
          )}
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            <Volume2 className="h-3 w-3" />
            {engine === "piper" ? "Piper" : engine === "browser" ? "Browser voice" : "…"}
          </span>
          <span className={cn("text-[10px]", remaining <= 1 ? "text-destructive" : "text-muted-foreground")}>
            {remaining} play{remaining !== 1 ? "s" : ""} left
          </span>
        </div>
      </div>
      {label && <p className="mt-2 text-xs text-muted-foreground">{label}</p>}
    </div>
  );
}
