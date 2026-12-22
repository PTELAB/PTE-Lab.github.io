"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from "recharts";
import { Loader2, BarChart3, TrendingUp, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { OverviewStats } from "@/lib/server/exam";
import { QUESTION_META } from "@/lib/types";
import { pteBandColor } from "@/lib/utils";

const fadeUp = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } } as const;

export default function AnalyticsPage() {
  const [stats, setStats] = React.useState<OverviewStats | null>(null);

  React.useEffect(() => { fetch("/api/stats").then(r => r.json()).then(setStats).catch(() => { }); }, []);

  if (!stats) return <div className="grid place-items-center py-24"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>;

  const hasData = stats.totalAttempts > 0;
  const bars = (["speaking", "writing", "reading", "listening"] as const).map(s => ({ skill: s[0].toUpperCase() + s.slice(1), pte: stats.skillPte[s] || 0 }));
  const typeRows = stats.typeAccuracy.filter(t => t.count > 0);
  const lineData = stats.weekly.map((w, i) => ({ ...w, cumulative: stats.weekly.slice(0, i + 1).reduce((s, x) => s + x.count, 0) }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <motion.div {...fadeUp} className="mb-8 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><BarChart3 className="h-5 w-5 text-accent" /></span>
        <div>
          <h1 className="font-display text-2xl font-bold">Performance Analytics</h1>
          <p className="text-sm text-muted-foreground">Honest numbers from your local attempt history — nothing is simulated.</p>
        </div>
      </motion.div>

      {!hasData ? (
        <Card className="grid place-items-center p-16 text-center">
          <Target className="h-10 w-10 text-muted-foreground/40" />
          <h2 className="mt-4 font-display text-lg font-semibold">Analytics unlock with your first exam</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">Take a full mock or any practice session — every scored attempt feeds these charts.</p>
        </Card>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <motion.div {...fadeUp}>
              <Card className="p-6">
                <h2 className="mb-1 font-display font-semibold">Skill bands</h2>
                <p className="mb-4 text-xs text-muted-foreground">Estimated PTE scores per skill (10–90 scale)</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bars} margin={{ left: -22, top: 8 }}>
                      <XAxis dataKey="skill" tick={{ fontSize: 12, fill: "currentColor" }} className="text-muted-foreground" axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 90]} ticks={[0, 20, 40, 60, 80, 90]} tick={{ fontSize: 11, fill: "currentColor" }} className="text-muted-foreground" axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                      <Bar dataKey="pte" radius={[8, 8, 0, 0]} maxBarSize={64}>
                        {bars.map((b, i) => <Cell key={i} fill={pteBandColor(b.pte)} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </motion.div>

            <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.08 }}>
              <Card className="p-6">
                <h2 className="mb-1 font-display font-semibold">Momentum</h2>
                <p className="mb-4 text-xs text-muted-foreground">Daily questions and cumulative volume (14 days)</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineData} margin={{ left: -22, top: 8 }}>
                      <CartesianGrid stroke="currentColor" className="text-muted" strokeDasharray="3 4" opacity={0.4} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: "currentColor" }} className="text-muted-foreground" interval={3} axisLine={false} tickLine={false} />
                      <YAxis hide tick={{ fontSize: 11, fill: "currentColor" }} className="text-muted-foreground" axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                      <Line dataKey="count" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} name="Questions/day" />
                      <Line dataKey="cumulative" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="5 4" dot={false} name="Cumulative" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </motion.div>
          </div>

          <motion.div {...fadeUp}>
            <Card className="p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-semibold">Question-type accuracy</h2>
                  <p className="text-xs text-muted-foreground">Sorted weakest-first — attack the top of this list</p>
                </div>
                <Badge variant="accent"><TrendingUp className="h-3 w-3" /> {typeRows.length} types attempted</Badge>
              </div>
              {typeRows.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No typed attempts yet.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {typeRows.map((t, i) => {
                    const meta = QUESTION_META[t.type as keyof typeof QUESTION_META];
                    return (
                      <div key={t.type} className="rounded-xl border p-3.5">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span className="truncate">{meta?.label ?? t.type}</span>
                          <span className={t.avg >= 65 ? "text-success" : t.avg >= 40 ? "text-warning" : "text-destructive"}>{t.avg}% · {t.count}×</span>
                        </div>
                        <Progress value={t.avg} className="mt-2 h-1.5" />
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-4">
            {[
              { label: "Total attempts", value: stats.totalAttempts },
              { label: "Exams completed", value: stats.totalExams },
              { label: "Day streak", value: stats.streakDays },
              { label: "Strongest skill", value: stats.strongestSkill ? stats.strongestSkill[0].toUpperCase() + stats.strongestSkill.slice(1) : "—" },
            ].map((s, i) => (
              <motion.div key={s.label} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }}>
                <Card className="p-5 text-center">
                  <p className="font-display text-2xl font-bold">{s.value}</p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
