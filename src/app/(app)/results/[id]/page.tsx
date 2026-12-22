"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Loader2, ArrowLeft, Trophy, Target, TrendingUp, Lightbulb, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Ring } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { QuestionCard } from "@/components/exam/question-card";
import { QUESTION_META, type AnswerPayload, type AttemptRecord, type ExamSession, type Question } from "@/lib/types";
import { fmtDateTime, pteBandColor, scoreBand } from "@/lib/utils";

interface Data { session: ExamSession; questions: Question[]; attempts: AttemptRecord[] }

export default function ResultDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = React.useState<Data | null>(null);
  const [notFound, setNotFound] = React.useState(false);

  React.useEffect(() => {
    fetch(`/api/exam/${id}/submit`).then(async r => {
      if (!r.ok) { setNotFound(true); return; }
      setData(await r.json());
    }).catch(() => setNotFound(true));
  }, [id]);

  if (notFound) return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><p className="text-muted-foreground">Result not found.</p><Link href="/results" className="mt-3 inline-block"><Badge variant="accent">← All results</Badge></Link></div>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>;

  const { session, questions, attempts } = data;
  const qMap = new Map(questions.map(q => [q.id, q]));
  const band = scoreBand(session.overall_score ?? 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/results" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All results</Link>

      {/* header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-8 p-6 md:p-8">
            <div className="text-center">
              <Ring value={(((session.overall_score ?? 10) - 10) / 80) * 100} size={130} thickness={11}
                label={<><span className="font-display text-3xl font-extrabold">{session.overall_score ?? "—"}</span><span className="text-sm text-muted-foreground">/90</span></>}
                sublabel="Overall estimate" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold">{session.label}</h1>
                <Badge variant="accent">{band.label}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Completed {fmtDateTime(session.completed_at)} · {attempts.length} questions · mode: {session.mode}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(session.breakdown ?? []).filter(b => b.answered > 0).map(b => (
                  <div key={b.skill} className="rounded-xl border bg-muted/40 p-3 text-center">
                    <p className="font-display text-xl font-bold" style={{ color: pteBandColor(b.pte) }}>{b.pte}</p>
                    <p className="text-[11px] capitalize text-muted-foreground">{b.skill} · {b.answered} items</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* question-by-question */}
      <h2 className="mb-4 font-display text-lg font-semibold">Question report</h2>
      <div className="space-y-4">
        {attempts.map((a, i) => {
          const q = qMap.get(a.question_id);
          if (!q) return null;
          const band2 = scoreBand(a.pte_score);
          return (
            <motion.div key={a.id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.4 }}>
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-3 border-b bg-muted/30 px-5 py-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-muted text-xs font-bold">{i + 1}</span>
                  <h3 className="font-medium">{QUESTION_META[a.type]?.label ?? a.type}</h3>
                  <Badge className="capitalize" variant="secondary">{a.skill}</Badge>
                  <span className="ml-auto inline-flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{a.score}%</span>
                    <span className={`font-display text-lg font-bold ${band2.cls}`}>{a.pte_score}</span>
                    <Badge variant={a.score >= 65 ? "success" : a.score >= 40 ? "warning" : "destructive"}>{a.score >= 65 ? "Strong" : a.score >= 40 ? "Borderline" : "Weak"}</Badge>
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div className="rounded-xl border p-4 opacity-90">
                    <QuestionCard question={q} answer={a.answer} onChange={() => {}} mode="practice" showAnswers={["rw_fill_blanks", "r_mcq_single", "r_mcq_multiple", "r_reorder", "l_fill_blanks", "highlight_correct_summary", "select_missing_word", "highlight_incorrect_words", "write_from_dictation"].includes(q.type)} />
                  </div>

                  {/* scoring dimensions */}
                  {a.dimensions?.length > 0 && (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {a.dimensions.map((d, di) => (
                        <div key={di} className="rounded-lg border bg-muted/30 p-3">
                          <div className="flex items-center justify-between text-xs font-medium">
                            <span>{d.name}</span>
                            <span className={d.score >= 65 ? "text-success" : d.score >= 40 ? "text-warning" : "text-destructive"}>{d.score}{d.max === 100 ? "%" : `/${d.max}`}</span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, d.score / d.max * 100)}%`, background: d.score >= 65 ? "#34d399" : d.score >= 40 ? "#fbbf24" : "#fb7185" }} />
                          </div>
                          {d.note && <p className="mt-1.5 text-[11px] text-muted-foreground">{d.note}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    {a.strengths?.length > 0 && (
                      <div className="rounded-xl border border-success/25 bg-success/5 p-3.5">
                        <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-success"><TrendingUp className="h-3.5 w-3.5" /> Strengths</p>
                        <ul className="space-y-1">{a.strengths.map((s, si) => <li key={si} className="text-xs leading-relaxed text-muted-foreground">• {s}</li>)}</ul>
                      </div>
                    )}
                    {a.improvements?.length > 0 && (
                      <div className="rounded-xl border border-accent/25 bg-accent/5 p-3.5">
                        <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent"><Lightbulb className="h-3.5 w-3.5" /> Next steps</p>
                        <ul className="space-y-1">{a.improvements.map((s, si) => <li key={si} className="text-xs leading-relaxed text-muted-foreground">• {s}</li>)}</ul>
                      </div>
                    )}
                  </div>

                  {q.explanation && (
                    <div className="rounded-xl border bg-muted/40 p-3.5">
                      <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><BookOpen className="h-3.5 w-3.5" /> Explanation</p>
                      <p className="text-sm leading-relaxed">{q.explanation}</p>
                    </div>
                  )}
                  <p className="text-right text-[11px] text-muted-foreground">Scored by: {a.scored_by === "ai" ? "local AI + rubric blend" : a.scored_by === "heuristic" ? "transparent rubric engine" : "deterministic objective engine"} · {a.duration_sec}s</p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
