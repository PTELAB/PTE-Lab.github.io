import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  indicatorClass?: string;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, max = 100, indicatorClass, ...props }, ref) => {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    return (
      <div ref={ref} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}
        className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted", className)} {...props}>
        <div className={cn("h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-500 transition-all duration-700 ease-out", indicatorClass)}
          style={{ width: pct + "%" }} />
      </div>
    );
  }
);
Progress.displayName = "Progress";

const Ring = React.forwardRef<HTMLDivElement, { value: number; size?: number; thickness?: number; label?: React.ReactNode; sublabel?: string; color?: string }>(
  ({ value, size = 120, thickness = 10, label, sublabel, color }, ref) => {
    const r = (size - thickness) / 2;
    const c = 2 * Math.PI * r;
    const v = Math.max(0, Math.min(100, value));
    const col = color ?? "url(#ringGrad)";
    return (
      <div ref={ref} className="relative inline-flex items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={thickness} className="text-muted" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={thickness} strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c - (v / 100) * c}
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.21,1.02,0.73,1)" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label}
          {sublabel && <span className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">{sublabel}</span>}
        </div>
      </div>
    );
  }
);
Ring.displayName = "Ring";

export { Progress, Ring };
