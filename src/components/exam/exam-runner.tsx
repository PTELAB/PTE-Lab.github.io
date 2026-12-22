"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Flag, Timer as TimerIcon, ListChecks, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { QuestionCard } from "./question-card";
import { QUESTION_META, type AnswerPayload, type Question } from "@/lib/types";
import { cn } from "@/lib/utils";

type Phase = "intro" | "running" | "submitting" | "finished";

const PER_TYPE_SECONDS: Record<string, number> = {
  read_aloud: 40, repeat_sentence: 15, describe_image: 45, re_tell_lecture: 70, answer_short_question: 12,
  summarize_written_text: 600, write_essay: 1200, rw_fill_blanks: 150, r_mcq_single: 120, r_mcq_multiple: 150,
  r_reorder: 150, summarize_spoken_text: 600, l_fill_blanks: 120, highlight_correct_summary: 120,
  select_missing_word: 25, highlight_incorrect_words: 120, write_from_dictation: 45,
};

export function ExamRunner({
  questions, sessionId, mode, label, durationMin = 0,
}: {
  questions: Question[]; sessionId: number; mode: "practice" | "exam"; label: string; durationMin?: number;
}) {
  const router = useRouter();
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [idx, setIdx] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<number, AnswerPayload | null>>({});
  const [durations, setDurations] = React.useState<Record<number, number>>({});
  const [elapsed, setElapsed] = React.useState(0);
  const [qElapsed, setQElapsed] = React.useState(0);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const startedAt = React.useRef(Date.now());
  const qStart = React.useRef(Date.now());
  const saveKey = `ptelab-answers-${sessionId}`;

  // restore autosaved answers
  React.useEffect(() => {
    try {
      const saved = sessionStorage.getItem(saveKey);
      if (saved) setAnswers(JSON.parse(saved));
    } catch { }
  }, [saveKey]);

  // autosave
  React.useEffect(() => {
    try { sessionStorage.setItem(saveKey, JSON.stringify(answers)); } catch { }
  }, [answers, saveKey]);

  // timers
  React.useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => { setElapsed(e => e + 1); setQElapsed(e => e + 1); }, 1000);
    return () => clearInterval(t);
  }, [phase]);

  const q = questions[idx];
  const meta = q ? QUESTION_META[q.type] : null;
  const perQ = q ? PER_TYPE_SECONDS[q.type] ?? 120 : 120;
  const totalSec = durationMin > 0 ? durationMin * 60 : 0;
  const remainingTotal = Math.max(0, totalSec - elapsed);
  const answeredCount = Object.values(answers).filter(Boolean).length;

  const commitDuration = () => {
    const secs = Math.round((Date.now() - qStart.current) / 1000);
    setDurations(d => ({ ...d, [q.id]: (d[q.id] ?? 0) + secs }));
    qStart.current = Date.now();
    setQElapsed(0);
  };

  const goto = (i: number) => {
    if (i < 0 || i >= questions.length) return;
    commitDuration();
    setIdx(i);
    if (i > 0 && i === questions.length - 1) { /* noop */ }
  };

  const setAnswer = (a: AnswerPayload | null) => setAnswers(prev => ({ ...prev, [q.id]: a }));

  const finish = async () => {
    commitDuration();
    setPhase("submitting");
    try {
      const payload = {
        answers: questions.map(qq => ({
          questionId: qq.id,
          answer: answers[qq.id] ?? null,
          durationSec: durations[qq.id] ?? 0,
        })),
      };
      const r = await fetch(`/api/exam/${sessionId}/submit`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error(await r.text());
      setPhase("finished");
      try { sessionStorage.removeItem(saveKey); } catch { }
      router.push(`/results/${sessionId}`);
    } catch (e) {
      console.error(e);
      setPhase("running");
      alert("Could not submit — your answers are autosaved. Check the connection to the local server and press Finish again.");
    }
  };

  // auto-submit when exam timer runs out
  React.useEffect(() => {
    if (phase === "running" && totalSec > 0 && remainingTotal === 0) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingTotal, phase]);

  // ---------------------------------------------------------------- intro
  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card className="overflow-hidden border-border/70 shadow-lifted">
            <div className="border-b bg-gradient-to-r from-primary via-primary to-accent/20 p-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{mode === "exam" ? "Examination" : "Practice"}</p>
              <h1 className="mt-2 font-display text-2xl font-bold md:text-3xl">{label}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{questions.length} questions · answers autosaved locally</p>
            </div>
            <div className="space-y-5 p-8">
              <div className="flex gap-3 rounded-xl border bg-muted/40 p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                  <p>• Use the microphone when speaking questions appear — allow access when prompted. Recording never starts automatically.</p>
                  <p>• Audio players have a limited number of plays, like the real exam.</p>
                  <p>• You can navigate freely between questions with the palette or arrows.</p>
                  {totalSec > 0 && <p>• This exam has a total time limit of <b className="text-foreground">{durationMin} minutes</b> — it submits automatically at zero.</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {(["speaking", "writing", "reading", "listening"] as const).map(s => {
                  const n = questions.filter(x => x.skill === s).length;
                  if (!n) return null;
                  return <div key={s} className="rounded-xl border bg-card p-3 text-center"><p className="text-xl font-bold">{n}</p><p className="text-xs capitalize text-muted-foreground">{s}</p></div>;
                })}
              </div>
              <Button size="lg" variant="accent" className="w-full shadow-glow-sm" onClick={() => { startedAt.current = Date.now(); qStart.current = Date.now(); setPhase("running"); }}>
                Begin {mode === "exam" ? "Examination" : "Practice"}
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (!q) return null;

  // ---------------------------------------------------------------- submitting / finished
  if (phase === "submitting" || phase === "finished") {
    return (
      <div className="grid min-h-[60vh] place-items-center px-4">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-accent/20 border-t-accent" />
          <p className="mt-4 font-medium">Scoring your examination…</p>
          <p className="mt-1 text-sm text-muted-foreground">Objective questions are scored instantly; open answers use the rubric engine.</p>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- running
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      {/* header bar */}
      <div className="sticky top-0 z-30 -mx-4 mb-6 border-b bg-background/85 px-4 pb-3 pt-2 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold">
            <ListChecks className="h-3.5 w-3.5 text-accent" />
            Question {idx + 1} / {questions.length}
          </span>
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            qElapsed > perQ ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground")}>
            <TimerIcon className="h-3.5 w-3.5" />
            {Math.floor(qElapsed / 60)}:{String(qElapsed % 60).padStart(2, "0")}
            <span className="opacity-60">/ recommended {Math.floor(perQ / 60)}:{String(perQ % 60).padStart(2, "0")}</span>
          </span>
          {totalSec > 0 && (
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
              remainingTotal < 120 ? "bg-destructive/15 text-destructive animate-blink" : "bg-muted text-muted-foreground")}>
              <TimerIcon className="h-3.5 w-3.5" />
              Total {Math.floor(remainingTotal / 60)}:{String(remainingTotal % 60).padStart(2, "0")}
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPaletteOpen(p => !p)}>Navigator</Button>
            <Button variant="accent" size="sm" onClick={finish}><Flag className="h-3.5 w-3.5" /> Finish &amp; Score</Button>
          </div>
        </div>
        <Progress value={(idx + 1) / questions.length * 100} className="mt-3 h-1" />
      </div>

      {/* question palette */}
      <AnimatePresence>
        {paletteOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden">
            <div className="mb-6 flex flex-wrap gap-2 rounded-xl border bg-card p-3">
              {questions.map((qq, i) => (
                <button key={qq.id} onClick={() => { goto(i); setPaletteOpen(false); }}
                  className={cn("grid h-9 w-9 place-items-center rounded-lg border text-xs font-bold transition-all",
                    i === idx ? "border-accent bg-accent text-white shadow-glow-sm" :
                      answers[qq.id] ? "border-success/40 bg-success/15 text-success" : "border-border bg-muted/50 text-muted-foreground hover:border-accent/40")}>
                  {i + 1}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* question */}
      <AnimatePresence mode="wait">
        <motion.div key={q.id}
          initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22, ease: "easeOut" }}>
          <Card className="border-border/70 p-5 md:p-7">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-semibold">{meta?.label}</h2>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">{q.skill}</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">{q.difficulty}</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{q.topic}</span>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">{q.prompt}</p>
            <QuestionCard question={q} answer={answers[q.id] ?? null} onChange={setAnswer} mode={mode} />
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* navigation */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="outline" onClick={() => goto(idx - 1)} disabled={idx === 0}><ArrowLeft className="h-4 w-4" /> Previous</Button>
        <p className="hidden text-xs text-muted-foreground sm:block">{answeredCount}/{questions.length} answered</p>
        {idx < questions.length - 1
          ? <Button variant="accent" onClick={() => goto(idx + 1)}>Next <ArrowRight className="h-4 w-4" /></Button>
          : <Button variant="accent" onClick={finish}><CheckCircle2 className="h-4 w-4" /> Finish &amp; Score</Button>}
      </div>
    </div>
  );
}
