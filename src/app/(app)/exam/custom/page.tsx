"use client";

import * as React from "react";
import { SlidersHorizontal, Loader2, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, Input } from "@/components/ui/input";
import { ExamRunner } from "@/components/exam/exam-runner";
import { QUESTION_META, TOPICS, TYPES_BY_SKILL, type Question, type QuestionType } from "@/lib/types";

export default function CustomExamPage() {
  const [skill, setSkill] = React.useState("all");
  const [types, setTypes] = React.useState<string[]>([]);
  const [difficulty, setDifficulty] = React.useState("all");
  const [topic, setTopic] = React.useState("all");
  const [count, setCount] = React.useState(12);
  const [minutes, setMinutes] = React.useState(0);
  const [label, setLabel] = React.useState("Custom Exam");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [session, setSession] = React.useState<{ sessionId: number; questions: Question[] } | null>(null);

  const allTypes = Object.keys(QUESTION_META) as QuestionType[];
  const shownTypes = skill === "all" ? allTypes : TYPES_BY_SKILL[skill as keyof typeof TYPES_BY_SKILL];

  const start = async () => {
    setLoading(true); setError(null);
    try {
      const r = await fetch("/api/exam/start", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "custom", label: label || "Custom Exam",
          skill, types: types.length ? types : undefined, difficulty, topic, count, durationSec: minutes * 60,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed to start");
      setSession(j);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  if (session) {
    return <ExamRunner questions={session.questions} sessionId={session.sessionId} mode="exam" label={label || "Custom Exam"} durationMin={minutes > 0 ? minutes : 0} />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><SlidersHorizontal className="h-5 w-5 text-accent" /></span>
        <div>
          <h1 className="font-display text-2xl font-bold">Custom Examination</h1>
          <p className="text-sm text-muted-foreground">Build a targeted exam from any skill, question type, difficulty and topic.</p>
        </div>
      </div>

      <Card className="p-6">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Exam name</p>
              <Input value={label} onChange={e => setLabel(e.target.value)} placeholder="e.g. Reading Blitz" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Skill</p>
              <Select value={skill} onChange={e => { setSkill(e.target.value); setTypes([]); }}>
                <option value="all">All skills</option>
                <option value="speaking">Speaking</option><option value="writing">Writing</option>
                <option value="reading">Reading</option><option value="listening">Listening</option>
              </Select>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Question types {types.length > 0 && <span className="text-accent">({types.length} selected)</span>}</p>
            <div className="flex flex-wrap gap-2">
              {shownTypes.map(t => {
                const on = types.includes(t);
                return (
                  <button key={t} onClick={() => setTypes(s => on ? s.filter(x => x !== t) : [...s, t])}
                    className={on ? "rounded-full border border-accent bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent" : "rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-accent/40 hover:text-foreground"}>
                    {QUESTION_META[t as QuestionType].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">Leave empty to include all types for the chosen skill.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Difficulty</p>
              <Select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
                <option value="all">All</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
              </Select>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Topic</p>
              <Select value={topic} onChange={e => setTopic(e.target.value)}>
                <option value="all">All</option>
                {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
              </Select>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Questions</p>
              <Select value={count} onChange={e => setCount(Number(e.target.value))}>
                {[5, 8, 10, 12, 16, 20, 25, 30].map(n => <option key={n} value={n}>{n}</option>)}
              </Select>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Timer (min)</p>
              <Select value={minutes} onChange={e => setMinutes(Number(e.target.value))}>
                {[0, 10, 15, 20, 30, 45, 60, 90].map(n => <option key={n} value={n}>{n === 0 ? "No limit" : n}</option>)}
              </Select>
            </div>
          </div>

          {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          <Button variant="accent" size="lg" onClick={start} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Assembling…" : "Start Custom Exam"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
