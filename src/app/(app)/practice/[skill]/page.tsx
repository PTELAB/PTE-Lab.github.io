"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Mic, PenLine, BookOpen, Headphones, Loader2, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ExamRunner } from "@/components/exam/exam-runner";
import { QUESTION_META, TOPICS, TYPES_BY_SKILL, type Difficulty, type Question, type Skill } from "@/lib/types";

const SKILL_INFO: Record<Skill, { icon: React.ElementType; blurb: string; tips: string[] }> = {
  speaking: {
    icon: Mic, blurb: "Read Aloud, Repeat Sentence, Describe Image, Re-tell Lecture and Short Answer — with recording, waveform and transcription.",
    tips: ["Record in a quiet room with the mic about 20 cm away.", "Fluency beats speed — steady pace, no long pauses.", "Finish sentences; dropped endings cost content marks."],
  },
  writing: {
    icon: PenLine, blurb: "Summarize Written Text (one sentence, 5–75 words) and Essay (200–300 words) with transparent rubric scoring.",
    tips: ["SWT is exactly ONE sentence — master commas and relative clauses.", "Essay: 4 paragraphs — intro, two bodies with examples, conclusion.", "Always leave 2 minutes to proofread spelling and grammar."],
  },
  reading: {
    icon: BookOpen, blurb: "Fill in the Blanks, single & multiple choice and Re-order Paragraphs — all objectively scored with full explanations.",
    tips: ["Read around each blank for grammar and collocation cues.", "In Re-order, lock the opening sentence first, then chain pronoun links.", "MCQ-multiple: wrong selections subtract marks — choose carefully."],
  },
  listening: {
    icon: Headphones, blurb: "Spoken summaries, transcript blanks, dictation and highlight-the-error drills with offline text-to-speech.",
    tips: ["Write from Dictation carries heavy weight — train it daily.", "Note keywords while listening; fill blanks from memory first.", "In Highlight Incorrect Words follow the cursor with your eyes."],
  },
};

export default function PracticePage() {
  const params = useParams<{ skill: string }>();
  const skill = (["speaking", "writing", "reading", "listening"].includes(params.skill) ? params.skill : "speaking") as Skill;
  const info = SKILL_INFO[skill];
  const types = TYPES_BY_SKILL[skill];

  const [selected, setSelected] = React.useState<string[]>(types);
  const [difficulty, setDifficulty] = React.useState<string>("all");
  const [topic, setTopic] = React.useState<string>("all");
  const [count, setCount] = React.useState(5);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [session, setSession] = React.useState<{ sessionId: number; questions: Question[] } | null>(null);

  React.useEffect(() => { setSelected(types); }, [skill]); // reset on skill change

  const start = async () => {
    setLoading(true); setError(null);
    try {
      const r = await fetch("/api/exam/start", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "practice", label: `${skill[0].toUpperCase()}${skill.slice(1)} Practice`,
          skill, types: selected.length ? selected : types, difficulty, topic, count,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed to start");
      setSession(j);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (session) {
    return <ExamRunner questions={session.questions} sessionId={session.sessionId} mode="practice" label={`${skill[0].toUpperCase()}${skill.slice(1)} Practice`} />;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><info.icon className="h-5 w-5 text-accent" /></span>
        <div>
          <h1 className="font-display text-2xl font-bold capitalize">{skill} Practice</h1>
          <p className="text-sm text-muted-foreground">{info.blurb}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-4 font-display font-semibold">Build your session</h2>
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Question types</p>
              <div className="flex flex-wrap gap-2">
                {types.map(t => {
                  const on = selected.includes(t);
                  return (
                    <button key={t} onClick={() => setSelected(s => on ? s.filter(x => x !== t) : [...s, t])}
                      className={cn2(on)}>
                      {QUESTION_META[t].label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Difficulty</p>
                <Select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
                  <option value="all">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                </Select>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Topic</p>
                <Select value={topic} onChange={e => setTopic(e.target.value)}>
                  <option value="all">All topics</option>
                  {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Questions</p>
                <Select value={count} onChange={e => setCount(Number(e.target.value))}>
                  {[3, 5, 8, 10, 15, 20].map(n => <option key={n} value={n}>{n}</option>)}
                </Select>
              </div>
            </div>
            {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            <Button variant="accent" size="lg" className="w-full sm:w-auto shadow-glow-sm" onClick={start} disabled={loading || selected.length === 0}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? "Preparing…" : "Start Practice"}
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-3 font-display font-semibold">Technique tips</h2>
          <ul className="space-y-2.5">
            {info.tips.map((t, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{t}
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-xl border border-accent/20 bg-accent/5 p-3 text-xs leading-relaxed text-muted-foreground">
            Need more questions? The <Badge variant="accent">AI Generator</Badge> creates unlimited new ones — online with Ollama or fully offline.
          </div>
        </Card>
      </div>
    </div>
  );
}

function cn2(on: boolean) {
  return [
    "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
    on ? "border-accent bg-accent/15 text-accent shadow-glow-sm" : "border-border text-muted-foreground hover:border-accent/40 hover:text-foreground",
  ].join(" ");
}
