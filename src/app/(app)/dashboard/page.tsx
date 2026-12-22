"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";
import { Flame, Target, CalendarCheck, Loader2, ArrowRight, Sparkles, Mic, PenLine, BookOpen, Headphones, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Ring, Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { OverviewStats } from "@/lib/server/exam";
import { fmtDateTime, pteBandColor } from "@/lib/utils";

const SKILL_ICON: Record<string, React.ElementType> = { speaking: Mic, writing: PenLine, reading: BookOpen, listening: Headphones };

const fadeUp = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } } as const;

export default function DashboardPage() {
  const [stats, setStats] = React.useState<OverviewStats | null>(null);

  React.useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  if (!stats) return <div className="grid place-items-center py-24"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>;

  const radarData = [
    { skill: "Speaking", score: stats.skillPte.speaking || 0 },
    { skill: "Writing", score: stats.skillPte.writing || 0 },
    { skill: "Reading", score: stats.skillPte.reading || 0 },
    { skill: "Listening", score: stats.skillPte.listening || 0 },
  ];
  const hasData = stats.totalAttempts > 0;
  const goalPct = stats.dailyGoal > 0 ? Math.min(100, (stats.todayCount / stats.dailyGoal) * 100) : 0;
  const weakest = stats.weakestSkill;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* header */}
      <motion.div {...fadeUp} className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your live performance profile — every number comes from your real attempts.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/exam/full"><Button variant="accent" className="shadow-glow-sm"><Sparkles className="h-4 w-4" /> New Mock Exam</Button></Link>
          <Link href="/tutor"><Button variant="outline">Ask AI Tutor</Button></Link>
        </div>
      </motion.div>

      {/* top row */}
      <div className="grid gap-5 lg:grid-cols-3">
        <motion.div {...fadeUp}>
          <Card className="flex h-full flex-col items-center p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Overall estimate</p>
            <Ring value={hasData ? ((stats.overallPte - 10) / 80) * 100 : 0} size={150} thickness={12}
              label={<><span className="font-display text-4xl font-extrabold">{hasData ? stats.overallPte : "—"}</span><span className="text-base text-muted-foreground">/90</span></>}
              sublabel={hasData ? "PTE scale" : "take a mock to begin"} />
            <div className="mt-5 grid w-full grid-cols-3 gap-2 text-center">
              <div><p className="font-display text-lg font-bold">{stats.totalAttempts}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Questions</p></div>
              <div><p className="font-display text-lg font-bold">{stats.totalExams}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Exams</p></div>
              <div><p className="font-display text-lg font-bold">{stats.streakDays}<Flame className="mb-0.5 ml-0.5 inline h-4 w-4 text-orange-400" /></p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Day streak</p></div>
            </div>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.08 }}>
          <Card className="h-full p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Skill radar</p>
            <div className="h-64 sm:h-56">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="66%">
                  <PolarGrid stroke="currentColor" className="text-muted" strokeDasharray="3 4" />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: "currentColor" }} className="text-muted-foreground" />
                  <Radar dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.28} strokeWidth={2} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1 text-center">
              {(["speaking", "writing", "reading", "listening"] as const).map(s => (
                <div key={s} className="rounded-lg bg-muted/50 py-1.5">
                  <p className="text-sm font-bold" style={{ color: pteBandColor(stats.skillPte[s]) }}>{stats.skillPte[s] || "—"}</p>
                  <p className="text-[9px] capitalize text-muted-foreground">{s}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.16 }}>
          <Card className="flex h-full flex-col p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Today&apos;s goal</p>
            <div className="flex items-center justify-between">
              <p className="text-3xl font-extrabold font-display"><CalendarCheck className="mr-1 inline h-6 w-6 text-accent" />{stats.todayCount}<span className="text-base font-medium text-muted-foreground">/{stats.dailyGoal}</span></p>
              <Badge variant={goalPct >= 100 ? "success" : goalPct > 0 ? "accent" : "secondary"}>{goalPct >= 100 ? "Goal reached!" : `${Math.round(goalPct)}%`}</Badge>
            </div>
            <Progress value={goalPct} className="mt-4 h-2.5" />
            <div className="mt-5 flex-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Activity (14 days)</p>
              <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.weekly} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.04} />
                      </linearGradient>
                    </defs>
                    <Area dataKey="count" stroke="#8b5cf6" strokeWidth={2} fill="url(#actGrad)" isAnimationActive={true} />
                    <XAxis dataKey="date" tick={{ fontSize: 9, fill: "currentColor" }} className="text-muted-foreground" interval={3} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* second row */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* recent exams */}
        <motion.div {...fadeUp}>
          <Card className="h-full p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Recent examinations</p>
              <Link href="/results" className="text-xs text-accent hover:underline">View all →</Link>
            </div>
            {stats.recentSessions.length === 0 ? (
              <div className="grid place-items-center py-8 text-center">
                <Target className="h-8 w-8 text-muted-foreground/40" />
                <p className="mt-3 text-sm text-muted-foreground">No sessions yet — your results will appear here.</p>
                <Link href="/exam/full" className="mt-3"><Button size="sm" variant="accent">Take first mock</Button></Link>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {stats.recentSessions.map((s: any) => (
                  <li key={s.id}>
                    <Link href={`/results/${s.id}`} className="flex items-center gap-3 rounded-xl border p-3 transition-all hover:border-accent/40 hover:bg-muted/40">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg font-display text-base font-bold"
                        style={{ background: pteBandColor(s.overall_score ?? 10) + "20", color: s.overall_score ? pteBandColor(s.overall_score) : "var(--muted-foreground)" }}>
                        {s.status === "completed" ? s.overall_score ?? "—" : "…"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{s.label}</p>
                        <p className="text-[11px] text-muted-foreground">{fmtDateTime(s.completed_at ?? s.started_at)} · {s.questionCount} items</p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </motion.div>

        {/* weakness analysis + recommendations */}
        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.08 }}>
          <Card className="h-full p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Weakness analysis &amp; plan</p>
            {weakest ? (
              <>
                <div className="rounded-xl border border-warning/25 bg-warning/5 p-4">
                  <p className="inline-flex items-center gap-2 text-sm font-semibold"><TrendingDown className="h-4 w-4 text-warning" /> Weakest skill: <span className="capitalize text-warning">{weakest}</span></p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">Estimated {stats.skillPte[weakest]}/90. Focus your next sessions here — it is the fastest path to a higher overall band.</p>
                </div>
                {stats.typeAccuracy.filter(t => t.count > 0).slice(0, 3).map(t => (
                  <div key={t.type} className="mt-3 rounded-xl border p-3">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="capitalize">{t.type.replace(/_/g, " ")}</span>
                      <span className={t.avg >= 65 ? "text-success" : t.avg >= 40 ? "text-warning" : "text-destructive"}>{t.avg}% avg · {t.count}×</span>
                    </div>
                    <Progress value={t.avg} className="mt-2 h-1.5" />
                  </div>
                ))}
                <Link href={`/practice/${weakest}`}>
                  <Button className="mt-4 w-full" variant="accent">
                    {React.createElement(SKILL_ICON[weakest], { className: "h-4 w-4" })}
                    Continue {weakest} practice <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            ) : (
              <div className="grid place-items-center py-8 text-center">
                <Sparkles className="h-8 w-8 text-muted-foreground/40" />
                <p className="mt-3 max-w-xs text-sm text-muted-foreground">Complete a mock exam and PTE LAB will map your weak points automatically and build a targeted plan.</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
