"use client";

import * as React from "react";
import type { ImageSpec } from "@/lib/types";

// Renders describe_image charts as crisp SVG (no external images needed)
export function ImageFigure({ spec }: { spec: ImageSpec }) {
  const w = 640, h = 400, pad = { l: 64, r: 32, t: 56, b: 64 };
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const grad = "url(#chartGrad)";

  if (spec.kind === "pie") {
    const slices = spec.slices ?? [];
    const total = slices.reduce((s, x) => s + x.value, 0) || 1;
    const colors = ["#8b5cf6", "#38bdf8", "#34d399", "#fbbf24", "#fb7185", "#a3e635"];
    let angle = -Math.PI / 2;
    const cx = w / 2, cy = h / 2 - 10, r = 130;
    return (
      <figure className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border bg-card">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
          <text x={w / 2} y={34} textAnchor="middle" className="fill-foreground" style={{ fontSize: 17, fontWeight: 600, fontFamily: "var(--font-sora)" }}>{spec.title}</text>
          {slices.map((s, i) => {
            const a0 = angle, a1 = angle + (s.value / total) * Math.PI * 2;
            angle = a1;
            const large = a1 - a0 > Math.PI ? 1 : 0;
            const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
            const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
            const pct = Math.round((s.value / total) * 100);
            return (
              <g key={i}>
                <path d={`M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`} fill={colors[i % colors.length]} stroke="var(--card)" strokeWidth={2} />
                <text x={cx + (r * 0.65) * Math.cos((a0 + a1) / 2)} y={cy + (r * 0.65) * Math.sin((a0 + a1) / 2)} textAnchor="middle" className="fill-white" style={{ fontSize: 13, fontWeight: 700 }}>{pct}%</text>
                <rect x={30 + i * 118} y={h - 34} width={10} height={10} rx={2} fill={colors[i % colors.length]} />
                <text x={46 + i * 118} y={h - 25} className="fill-muted-foreground" style={{ fontSize: 11 }}>{s.label} ({s.value})</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (spec.kind === "process") {
    const steps = spec.steps ?? [];
    const colors = ["#8b5cf6", "#38bdf8", "#34d399", "#fbbf24", "#fb7185"];
    const bw = (w - 80 - (steps.length - 1) * 46) / steps.length;
    return (
      <figure className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border bg-card">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
          <text x={w / 2} y={36} textAnchor="middle" className="fill-foreground" style={{ fontSize: 17, fontWeight: 600, fontFamily: "var(--font-sora)" }}>{spec.title}</text>
          {steps.map((s, i) => {
            const x = 40 + i * (bw + 46);
            const y = h / 2 - 70;
            return (
              <g key={i}>
                <rect x={x} y={y} width={bw} height={140} rx={16} fill="var(--muted)" stroke={colors[i % colors.length]} strokeWidth={2} />
                <rect x={x} y={y} width={bw} height={140} rx={16} fill={colors[i % colors.length]} opacity={0.08} />
                <circle cx={x + bw / 2} cy={y + 34} r={14} fill={colors[i % colors.length]} opacity={0.18} />
                <text x={x + bw / 2} y={y + 39} textAnchor="middle" style={{ fontSize: 13, fontWeight: 700 }} fill={colors[i % colors.length]}>{i + 1}</text>
                <text x={x + bw / 2} y={y + 84} textAnchor="middle" className="fill-foreground" style={{ fontSize: 13, fontWeight: 600 }}>
                  {s.split(" ").map((word, j, arr) => (
                    <tspan key={j} x={x + bw / 2} dy={j === 0 ? 0 : 15}>{word}</tspan>
                  ))}
                </text>
                {i < steps.length - 1 && (
                  <path d={`M ${x + bw + 8} ${y + 70} L ${x + bw + 38} ${y + 70}`} stroke={colors[(i + 1) % colors.length]} strokeWidth={2.5} markerEnd="url(#arrow)" />
                )}
              </g>
            );
          })}
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#38bdf8" />
            </marker>
          </defs>
        </svg>
      </figure>
    );
  }

  // bar / line
  const cats = spec.categories ?? [];
  const series = spec.series ?? [];
  const all = series.flatMap(s => s.values);
  const maxV = Math.max(...all, 1);
  const minV = Math.min(...all, 0);
  const range = maxV - minV || 1;
  const y = (v: number) => pad.t + ih - ((v - minV) / range) * ih;
  const x = (i: number) => pad.l + (i / Math.max(1, cats.length - 1)) * iw;
  const sColors = ["#8b5cf6", "#38bdf8", "#34d399"];

  return (
    <figure className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border bg-card">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <text x={w / 2} y={32} textAnchor="middle" className="fill-foreground" style={{ fontSize: 16, fontWeight: 600, fontFamily: "var(--font-sora)" }}>{spec.title}</text>
        {/* grid */}
        {[0, 0.25, 0.5, 0.75, 1].map(f => {
          const gy = pad.t + ih - f * ih;
          const val = Math.round(minV + f * range);
          return (
            <g key={f}>
              <line x1={pad.l} y1={gy} x2={w - pad.r} y2={gy} stroke="currentColor" className="text-muted" strokeWidth={1} strokeDasharray="3 4" opacity={0.5} />
              <text x={pad.l - 10} y={gy + 4} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: 11 }}>{val}</text>
            </g>
          );
        })}
        {/* axes */}
        <line x1={pad.l} y1={pad.t} x2={pad.l} y2={pad.t + ih} stroke="currentColor" className="text-muted-foreground" strokeWidth={1.5} />
        <line x1={pad.l} y1={pad.t + ih} x2={w - pad.r} y2={pad.t + ih} stroke="currentColor" className="text-muted-foreground" strokeWidth={1.5} />
        {/* category labels */}
        {cats.map((c, i) => (
          <text key={i} x={spec.kind === "bar" ? pad.l + (iw / cats.length) * (i + 0.5) : x(i)} y={pad.t + ih + 22} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 11.5 }}>{c}</text>
        ))}
        {/* bars */}
        {spec.kind === "bar" && series.map((s, si) => {
          const bw = (iw / cats.length) * 0.55 / series.length;
          return s.values.map((v, i) => {
            const cx = pad.l + (iw / cats.length) * (i + 0.5) - (series.length * bw) / 2 + si * bw;
            return <rect key={`${si}-${i}`} x={cx} y={y(v)} width={bw} height={pad.t + ih - y(v)} rx={4} fill={si === 0 ? grad : sColors[(si + 2) % 3]} opacity={0.9} />;
          });
        })}
        {/* lines */}
        {spec.kind === "line" && series.map((s, si) => (
          <g key={si}>
            <path d={s.values.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(v)}`).join(" ")} fill="none" stroke={sColors[si % 3]} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={4.5} fill={sColors[si % 3]} stroke="var(--card)" strokeWidth={2} />)}
          </g>
        ))}
        {/* legend */}
        {series.map((s, i) => (
          <g key={i}>
            <rect x={pad.l + i * 130} y={h - 22} width={12} height={4} rx={2} fill={sColors[i % 3]} />
            <text x={pad.l + 18 + i * 130} y={h - 17} className="fill-muted-foreground" style={{ fontSize: 11 }}>{s.name}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
