"use client";

import * as React from "react";
import { Sparkles, Loader2, Cpu, RefreshCw, Check, WifiOff, Zap, Library } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/tabs";
import { QuestionCard } from "@/components/exam/question-card";
import { QUESTION_META, TOPICS, TYPES_BY_SKILL, type Difficulty, type Question, type QuestionType, type Skill } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function GeneratorPage() {
  const [skill, setSkill] = React.useState<Skill>("speaking");
  const [types, setTypes] = React.useState<string[]>(["read_aloud"]);
  const [difficulty, setDifficulty] = React.useState<Difficulty>("medium");
  const [topic, setTopic] = React.useState<string>("Science");
  const [count, setCount] = React.useState(5);
  const [source, setSource] = React.useState<"auto" | "ai" | "offline">("auto");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [generated, setGenerated] = React.useState<Question[]>([]);
  const [aiUsed, setAiUsed] = React.useState(false);
  const [aiStatus, setAiStatus] = React.useState<{ ollamaReachable: boolean; models: string[] } | null>(null);
  const [tryQ, setTryQ] = React.useState<Question | null>(null);
  const [tryAnswer, setTryAnswer] = React.useState<any>(null);
  const [regenerating, setRegenerating] = React.useState<number | null>(null);

  React.useEffect(() => {
    fetch("/api/system/status").then(r => r.json()).then(j => setAiStatus({ ollamaReachable: j.ollama.reachable, models: j.ollama.models })).catch(() => { });
  }, []);

  const allTypes = TYPES_BY_SKILL[skill];
  React.useEffect(() => { setTypes(allTypes.slice(0, 1)); }, [skill]); // eslint-disable-line react-hooks/exhaustive-deps

  const generate = async (regenIndex?: number, regenType?: string) => {
    setLoading(regenIndex === undefined);
    setRegenerating(regenIndex ?? null);
    setError(null);
    try {
      const body = {
        types: regenIndex !== undefined && regenType ? [regenType] : (types.length ? types : allTypes),
        difficulty, topic, count: regenIndex !== undefined ? 1 : count, source,
      };
      const r = await fetch("/api/questions/generate", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Generation failed");
      setAiUsed(j.aiUsed);
      if (regenIndex !== undefined && regenType) {
        setGenerated(g => { const next = [...g]; next[regenIndex] = j.questions[0]; return next; });
      } else {
        setGenerated(j.questions);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRegenerating(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <GeneratorHeader aiStatus={aiStatus} />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* -------------------------------------------------- control panel */}
        <Card className="h-fit p-6 lg:sticky lg:top-6">
          <h2 className="mb-5 font-display font-semibold">Design your questions</h2>
          <div className="space-y-5">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Skill</p>
              <div className="grid grid-cols-2 gap-2">
                {(["speaking", "writing", "reading", "listening"] as Skill[]).map(s => (
                  <button key={s} onClick={() => setSkill(s)}
                    className={cn("rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-all",
                      skill === s ? "border-accent bg-accent/15 text-accent" : "border-border text-muted-foreground hover:border-accent/40")}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Question types</p>
              <div className="flex flex-wrap gap-1.5">
                {allTypes.map(t => {
                  const on = types.includes(t);
                  return (
                    <button key={t} onClick={() => setTypes(s => on ? s.filter(x => x !== t) : [...s, t])}
                      className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all",
                        on ? "border-accent bg-accent/15 text-accent" : "border-border text-muted-foreground hover:border-accent/40")}>
                      {QUESTION_META[t].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Difficulty</p>
                <Select value={difficulty} onChange={e => setDifficulty(e.target.value as Difficulty)}>
                  <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                </Select>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Topic</p>
                <Select value={topic} onChange={e => setTopic(e.target.value)}>
                  {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Number of questions</p>
              <Select value={count} onChange={e => setCount(Number(e.target.value))}>
                {[3, 5, 8, 10].map(n => <option key={n} value={n}>{n}</option>)}
              </Select>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Engine</p>
              <Select value={source} onChange={e => setSource(e.target.value as any)}>
                <option value="auto">Auto (AI if available, else offline)</option>
                <option value="ai">Force local AI (Ollama)</option>
                <option value="offline">Offline template engine</option>
              </Select>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                {aiStatus ? (aiStatus.ollamaReachable
                  ? <>Ollama online{aiStatus.models.length ? ` · ${aiStatus.models.length} model(s)` : ""} — AI generation active.</>
                  : <>Ollama not detected — the built-in offline engine will compose questions instantly.</>)
                  : "Checking AI status…"}
              </p>
            </div>

            <Button variant="accent" size="lg" className="w-full shadow-glow-sm" onClick={() => generate()} disabled={loading || types.length === 0}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? "Generating…" : "Generate Questions"}
            </Button>
            {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}
          </div>
        </Card>

        {/* -------------------------------------------------- results */}
        <div>
          {generated.length === 0 && !loading ? (
            <Card className="grid place-items-center p-16 text-center">
              <div className="rounded-2xl bg-gradient-to-br from-violet-500/15 to-sky-500/5 p-6">
                <Sparkles className="h-8 w-8 text-accent" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold">Infinite fresh practice</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Pick a skill, question types and difficulty, then generate. With Ollama running, questions are written by your local AI; without it, the template engine composes unlimited new items offline. Everything is saved to your local question bank.
              </p>
            </Card>
          ) : loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-5"><div className="flex items-center gap-3"><Loader2 className="h-4 w-4 animate-spin text-accent" /><div className="h-3 w-40 animate-pulse rounded bg-muted" /></div><div className="mt-4 space-y-2"><div className="h-3 w-full animate-pulse rounded bg-muted" /><div className="h-3 w-4/5 animate-pulse rounded bg-muted" /><div className="h-3 w-3/5 animate-pulse rounded bg-muted" /></div></Card>
              ))}
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Badge variant="accent"><Zap className="h-3 w-3" /> {generated.length} new questions saved to bank</Badge>
                <Badge variant="secondary">{aiUsed ? <><Cpu className="mr-1 h-3 w-3" /> local AI</> : <><WifiOff className="mr-1 h-3 w-3" /> offline engine</>}</Badge>
                <Link href="/question-bank" className="ml-auto inline-flex items-center gap-1 text-xs text-accent hover:underline"><Library className="h-3.5 w-3.5" /> Open question bank</Link>
              </div>
              <div className="space-y-4">
                {generated.map((q, i) => (
                  <Card key={q.id} className="p-5">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-muted text-xs font-bold">{i + 1}</span>
                      <h3 className="font-medium">{QUESTION_META[q.type].label}</h3>
                      <Badge variant="secondary" className="capitalize">{q.difficulty}</Badge>
                      <Badge variant="outline">{q.topic}</Badge>
                      <Badge variant={q.source === "ai" ? "accent" : "secondary"}>{q.source === "ai" ? "AI" : q.source === "offline" ? "Offline" : "Seed"}</Badge>
                      <div className="ml-auto flex gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => setTryQ(q)}><Check className="h-3.5 w-3.5" /> Preview</Button>
                        <Button size="sm" variant="ghost" onClick={() => generate(i, q.type)} disabled={regenerating === i}>
                          {regenerating === i ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Regenerate
                        </Button>
                      </div>
                    </div>
                    <QuestionPreview question={q} />
                    {q.explanation && <p className="mt-3 rounded-lg bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">{q.explanation}</p>}
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* try-question dialog */}
      <Dialog open={!!tryQ} onClose={() => { setTryQ(null); setTryAnswer(null); }} title="Try this question" className="max-w-3xl">
        {tryQ && (
          <div>
            <p className="mb-4 text-sm text-muted-foreground">{QUESTION_META[tryQ.type].label} · {QUESTION_META[tryQ.type].description}</p>
            <QuestionCard question={tryQ} answer={tryAnswer} onChange={setTryAnswer} mode="practice" />
            <p className="mt-4 text-xs text-muted-foreground">Your answer stays local — this is just a scratch attempt. For a scored run, start a practice session.</p>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function GeneratorHeader({ aiStatus }: { aiStatus: { ollamaReachable: boolean; models: string[] } | null }) {
  return (
    <div className="mb-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><Sparkles className="h-5 w-5 text-accent" /></span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">AI Question Generator</h1>
          <p className="text-sm text-muted-foreground">Unlimited new PTE-style questions — generated locally, saved locally.</p>
        </div>
        {aiStatus && (
          <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
            aiStatus.ollamaReachable ? "border-success/30 bg-success/10 text-success" : "border-warning/30 bg-warning/10 text-warning")}>
            {aiStatus.ollamaReachable ? <Cpu className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {aiStatus.ollamaReachable ? "Ollama connected" : "Offline engine"}
          </span>
        )}
      </div>
    </div>
  );
}

// compact, safe preview of any question content
function QuestionPreview({ question }: { question: Question }) {
  const c = question.content as any;
  let body: React.ReactNode = null;
  switch (question.type) {
    case "read_aloud": case "summarize_written_text":
      body = <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">{c.text ?? c.passage}</p>; break;
    case "repeat_sentence": case "write_from_dictation":
      body = <p className="text-sm italic text-muted-foreground">🔊 &ldquo;{c.sentence}&rdquo;</p>; break;
    case "answer_short_question":
      body = <p className="text-sm text-muted-foreground">Q: {c.question} — <span className="text-success">A: {c.expected?.[0]}</span></p>; break;
    case "write_essay":
      body = <p className="line-clamp-3 text-sm text-muted-foreground">{c.prompt}</p>; break;
    case "describe_image":
      body = <p className="text-sm text-muted-foreground">Image: {c.image?.title} — preview in dialog.</p>; break;
    case "rw_fill_blanks": case "l_fill_blanks":
      body = <p className="line-clamp-3 text-sm text-muted-foreground">{(c.passage ?? c.transcript ?? "").replace(/\{\d+\}/g, "␣____␣")}</p>; break;
    case "r_reorder":
      body = <ol className="list-decimal space-y-0.5 pl-4">{c.sentences.slice(0, 3).map((s: string, i: number) => <li key={i} className="line-clamp-1 text-sm text-muted-foreground">{s}</li>)}</ol>; break;
    default:
      body = <p className="line-clamp-3 text-sm text-muted-foreground">{c.passage ?? c.audioText?.slice(0, 220) ?? c.context ?? JSON.stringify(c).slice(0, 200)}</p>;
  }
  return body;
}
