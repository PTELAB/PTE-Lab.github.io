import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso.includes("T") ? iso : iso + "T00:00:00");
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch { return iso; }
}

export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch { return iso; }
}

export function fmtDuration(sec: number): string {
  if (!sec || sec < 0) return "0:00";
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function skillColor(skill: string): string {
  switch (skill) {
    case "speaking": return "text-violet-400 bg-violet-500/10 border-violet-500/20";
    case "writing": return "text-sky-400 bg-sky-500/10 border-sky-500/20";
    case "reading": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    case "listening": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    default: return "text-muted-foreground bg-muted border-border";
  }
}

export function scoreBand(pte: number): { label: string; cls: string } {
  if (pte >= 79) return { label: "Expert", cls: "text-emerald-400" };
  if (pte >= 65) return { label: "Proficient", cls: "text-sky-400" };
  if (pte >= 50) return { label: "Competent", cls: "text-violet-400" };
  if (pte >= 35) return { label: "Modest", cls: "text-amber-400" };
  return { label: "Developing", cls: "text-rose-400" };
}

// PTE-style overall: 10..90
export function pteBandColor(v: number): string {
  if (v >= 79) return "#34d399";
  if (v >= 65) return "#38bdf8";
  if (v >= 50) return "#a78bfa";
  if (v >= 35) return "#fbbf24";
  return "#fb7185";
}
