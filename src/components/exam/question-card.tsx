"use client";

import * as React from "react";
import { AudioPlayer } from "./audio-player";
import { RecorderPanel, type RecordingResult } from "./recorder";
import { ImageFigure } from "./image-figure";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AnswerPayload, Question } from "@/lib/types";
import { ChevronUp, ChevronDown, X } from "lucide-react";

// ---------------------------------------------------------------------------
// QuestionCard — renders the correct answer widget for each PTE question type
// ---------------------------------------------------------------------------

export interface QuestionCardProps {
  question: Question;
  answer: AnswerPayload | null;
  onChange: (a: AnswerPayload | null) => void;
  mode: "practice" | "exam";
  showAnswers?: boolean;
}

export function QuestionCard({ question, answer, onChange, mode, showAnswers = false }: QuestionCardProps) {
  const c = question.content as any;

  switch (question.type) {
    // ------------------------------------------------------------- speaking
    case "read_aloud":
      return <SpeakingBlock
        prep={35} max={40}
        upper={<PassageText text={c.text} />}
        answer={answer} onChange={onChange} />;

    case "repeat_sentence":
      return <SpeakingBlock
        prep={0} max={15}
        upper={<AudioPlayer text={c.sentence} label="Listen once carefully, then repeat the sentence exactly." maxPlays={mode === "exam" ? 2 : 3} />}
        answer={answer} onChange={onChange} />;

    case "describe_image":
      return <SpeakingBlock
        prep={25} max={40}
        upper={<div className="space-y-3"><ImageFigure spec={c.image} /></div>}
        answer={answer} onChange={onChange} />;

    case "re_tell_lecture":
      return <SpeakingBlock
        prep={12} max={40}
        upper={<div className="space-y-3">
          <AudioPlayer text={c.lectureText} label="Listen to the lecture. You may take notes below while listening." maxPlays={mode === "exam" ? 1 : 3} />
          <Scratchpad storageKey={`notes-${question.id}`} />
        </div>}
        answer={answer} onChange={onChange} />;

    case "answer_short_question":
      return <SpeakingBlock
        prep={0} max={10}
        upper={<AudioPlayer text={c.question} label="Answer briefly — one word or a short phrase." maxPlays={mode === "exam" ? 2 : 3} />}
        answer={answer} onChange={onChange} />;

    // ------------------------------------------------------------- writing
    case "summarize_written_text":
      return <WritingBlock answer={answer} onChange={onChange} min={5} max={75} hint="ONE sentence only — join ideas with commas, conjunctions and relative clauses.">
        <PassageText text={c.passage} />
      </WritingBlock>;

    case "write_essay":
      return <WritingBlock answer={answer} onChange={onChange} min={200} max={300} essay hint="Aim for 4 paragraphs: intro, two bodies with examples, conclusion.">
        <div className="rounded-xl border bg-muted/40 p-4">
          <p className="text-sm leading-relaxed">{c.prompt}</p>
        </div>
      </WritingBlock>;

    // ------------------------------------------------------------- reading
    case "rw_fill_blanks":
      return <FillBlanks passage={c.passage} blanks={c.blanks} answer={answer} onChange={onChange} showAnswers={showAnswers} />;

    case "r_mcq_single":
      return <div className="space-y-4">
        <PassageText text={c.passage} />
        <MCQOptions options={c.options} multiple={false}
          selected={answer?.kind === "choice" ? [answer.selected] : answer?.kind === "choices" ? answer.selected : []}
          onPick={(sel) => onChange(sel.length ? { kind: "choice", selected: sel[0] } : null)}
          correct={showAnswers ? c.answerIndex : undefined} />
      </div>;

    case "r_mcq_multiple":
      return <div className="space-y-4">
        <PassageText text={c.passage} />
        <MCQOptions options={c.options} multiple={true}
          selected={answer?.kind === "choices" ? answer.selected : []}
          onPick={(sel) => onChange({ kind: "choices", selected: sel })}
          correct={showAnswers ? c.answerIndices : undefined} />
      </div>;

    case "r_reorder":
      return <ReorderWidget sentences={c.sentences} answer={answer} onChange={onChange} showAnswers={showAnswers} correct={c.correctOrder} />;

    // ------------------------------------------------------------- listening
    case "summarize_spoken_text":
      return <div className="space-y-4">
        <AudioPlayer text={c.audioText} label="Summarize the talk in 50–70 words." maxPlays={mode === "exam" ? 2 : 3} />
        <WritingBlock answer={answer} onChange={onChange} min={50} max={70} hint="Include the main ideas and key terms. 50–70 words.">
          <div />
        </WritingBlock>
      </div>;

    case "l_fill_blanks":
      return <TranscriptBlanks transcript={c.transcript} answer={answer} onChange={onChange} audioText={c.audioText} showAnswers={showAnswers} blanks={c.blanks} mode={mode} />;

    case "highlight_correct_summary":
      return <div className="space-y-4">
        <AudioPlayer text={c.audioText} label="Choose the summary that best matches the recording." maxPlays={mode === "exam" ? 1 : 3} />
        <MCQOptions options={c.options} multiple={false}
          selected={answer?.kind === "choice" ? [answer.selected] : []}
          onPick={(sel) => onChange(sel.length ? { kind: "choice", selected: sel[0] } : null)}
          correct={showAnswers ? c.answerIndex : undefined} />
      </div>;

    case "select_missing_word":
      return <div className="space-y-4">
        <AudioPlayer text={c.context + " … [beep]"} label="The recording ends with a beep. Select the word that completes the sentence." maxPlays={mode === "exam" ? 2 : 3} />
        <MCQOptions options={c.options} multiple={false}
          selected={answer?.kind === "choice" ? [answer.selected] : []}
          onPick={(sel) => onChange(sel.length ? { kind: "choice", selected: sel[0] } : null)}
          correct={showAnswers ? c.answerIndex : undefined} />
      </div>;

    case "highlight_incorrect_words":
      return <HighlightWords transcript={c.transcript} answer={answer} onChange={onChange} audioText={c.audioText} mode={mode} />;

    case "write_from_dictation":
      return <div className="space-y-4">
        <AudioPlayer text={c.sentence} label="Listen and type the sentence exactly. Spelling counts." maxPlays={mode === "exam" ? 2 : 3} />
        <WritingBlock answer={answer} onChange={onChange} min={0} max={999} hint="Type the full sentence.">
          <div />
        </WritingBlock>
      </div>;

    default:
      return <p className="text-muted-foreground">Unknown question type.</p>;
  }
}

// --------------------------------------------------------------- primitives

function PassageText({ text }: { text: string }) {
  return (
    <div className="rounded-xl border bg-muted/30 p-5">
      <p className="whitespace-pre-wrap text-[15px] leading-7">{text}</p>
    </div>
  );
}

function WordCount({ n, min, max }: { n: number; min: number; max: number }) {
  const ok = n >= min && n <= max;
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", ok ? "bg-success/15 text-success" : n < min ? "bg-warning/15 text-warning" : "bg-destructive/15 text-destructive")}>
      {n} words {min > 0 && <span className="opacity-70">(target {min}–{max})</span>}
    </span>
  );
}

function SpeakingBlock({ prep, max, upper, answer, onChange }: {
  prep: number; max: number; upper: React.ReactNode; answer: AnswerPayload | null; onChange: (a: AnswerPayload | null) => void;
}) {
  return (
    <div className="space-y-4">
      {upper}
      <RecorderPanel
        prepareSec={prep} maxSec={max}
        hint={answer?.kind === "audio" ? `${answer.words} words recorded` : undefined}
        onSaved={(r: RecordingResult) => onChange({ kind: "audio", transcript: r.transcript, seconds: r.seconds, words: r.words })}
      />
    </div>
  );
}

function WritingBlock({ answer, onChange, min, max, hint, children, essay }: {
  answer: AnswerPayload | null; onChange: (a: AnswerPayload | null) => void; min: number; max: number; hint: string; children: React.ReactNode; essay?: boolean;
}) {
  const text = answer?.kind === "text" ? answer.text : answer?.kind === "dictation" ? answer.text : "";
  const wc = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-3">
      {children}
      <div className="rounded-xl border bg-muted/20 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <WordCount n={wc} min={min} max={max} />
          <span className="text-xs text-muted-foreground">{hint}</span>
        </div>
        <Textarea value={text} onChange={e => onChange({ kind: "text", text: e.target.value })}
          rows={essay ? 12 : 4}
          placeholder={essay ? "Write your essay (introduction, two body paragraphs, conclusion)…" : "Type your answer…"}
          className="bg-background leading-6" />
      </div>
    </div>
  );
}

function MCQOptions({ options, multiple, selected, onPick, correct }: {
  options: string[]; multiple: boolean; selected: number[]; onPick: (sel: number[]) => void; correct?: number | number[];
}) {
  const correctSet = correct === undefined ? null : new Set(Array.isArray(correct) ? correct : [correct]);
  const toggle = (i: number) => {
    if (multiple) {
      onPick(selected.includes(i) ? selected.filter(x => x !== i) : [...selected, i]);
    } else {
      onPick(selected[0] === i ? [] : [i]);
    }
  };
  return (
    <div className="space-y-2">
      {options.map((opt, i) => {
        const isSel = selected.includes(i);
        const isCorrect = correctSet?.has(i);
        return (
          <button key={i} onClick={() => toggle(i)}
            className={cn(
              "group flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-all",
              isSel ? "border-accent bg-accent/10 shadow-glow-sm" : "border-border hover:border-accent/40 hover:bg-muted/50",
              correctSet !== null && isCorrect && "border-success bg-success/10",
              correctSet !== null && isSel && !isCorrect && "border-destructive bg-destructive/10"
            )}>
            <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center border text-[10px] font-bold transition-colors",
              isSel ? "border-accent bg-accent text-white" : "border-muted-foreground/40")}>
              {multiple ? (isSel ? "✓" : "") : isSel ? "●" : String.fromCharCode(65 + i)}
            </span>
            <span className="leading-6">{opt}</span>
            {correctSet !== null && isCorrect && <Badge variant="success" className="ml-auto shrink-0">correct</Badge>}
          </button>
        );
      })}
      {correctSet !== null && !multiple && <p className="text-xs text-muted-foreground">Green = correct answer.</p>}
    </div>
  );
}

// Reading & Writing Fill in the Blanks — click a gap, then click a word
function FillBlanks({ passage, blanks, answer, onChange, showAnswers }: {
  passage: string; blanks: { answer: string; options: string[] }[]; answer: AnswerPayload | null; onChange: (a: AnswerPayload | null) => void; showAnswers: boolean;
}) {
  const words = answer?.kind === "blanks" ? answer.words : blanks.map(() => null);
  const [active, setActive] = React.useState<number | null>(null);
  const pool = React.useMemo(() => blanks.flatMap(b => b.options), [blanks]);
  const used = new Set(words.filter(Boolean) as string[]);

  const setWord = (i: number | null, w: string | null) => {
    const next = [...words];
    if (i !== null) next[i] = w;
    onChange({ kind: "blanks", words: next });
  };

  const parts = passage.split(/(\{\d+\})/g);
  return (
    <div className="space-y-4">
      {/* word pool */}
      <div className="flex flex-wrap gap-2 rounded-xl border bg-muted/30 p-3">
        {pool.map((w, i) => (
          <button key={i} disabled={used.has(w) || !pool.filter(x => x === w && !used.has(x)).length}
            onClick={() => { if (active !== null) { setWord(active, w); setActive(null); } }}
            className={cn("rounded-lg border px-3 py-1.5 text-sm font-medium transition-all",
              used.has(w) ? "opacity-25 pointer-events-none" : "hover:border-accent hover:bg-accent/10 cursor-pointer",
              active !== null && !used.has(w) && "border-accent/50 animate-pulse")}>
            {w}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Click a gap, then click a word. Click a filled gap to remove the word.</p>

      <div className="rounded-xl border bg-muted/30 p-5 text-[15px] leading-8">
        {parts.map((p, i) => {
          const m = p.match(/^\{(\d+)\}$/);
          if (!m) return <span key={i}>{p}</span>;
          const bi = Number(m[1]) - 1;
          const val = words[bi];
          return (
            <button key={i}
              onClick={() => { if (val) setWord(bi, null); else setActive(bi === active ? null : bi); }}
              className={cn("mx-1 inline-flex min-w-[90px] items-center justify-center rounded-md border-b-2 px-2 py-0.5 text-center text-sm font-medium transition-all",
                val ? "border-accent bg-accent/10 text-accent" : "border-dashed border-muted-foreground/50 text-muted-foreground",
                active === bi && "ring-2 ring-accent/50")}>
              {val ?? `gap ${bi + 1}`}
            </button>
          );
        })}
      </div>

      {showAnswers && (
        <div className="rounded-xl border border-success/30 bg-success/10 p-3 text-sm">
          <span className="font-semibold text-success">Answers: </span>
          {blanks.map((b, i) => <span key={i} className="ml-2">{i + 1}. <b>{b.answer}</b></span>)}
        </div>
      )}
    </div>
  );
}

// Listening transcript blanks — inline inputs
function TranscriptBlanks({ transcript, blanks, answer, onChange, audioText, showAnswers, mode }: {
  transcript: string; blanks: { answer: string }[]; answer: AnswerPayload | null; onChange: (a: AnswerPayload | null) => void; audioText: string; showAnswers: boolean; mode: "practice" | "exam";
}) {
  const words = answer?.kind === "blanks" ? answer.words : blanks.map(() => null);
  const parts = transcript.split(/(\{\d+\})/g);
  return (
    <div className="space-y-4">
      <AudioPlayer text={audioText} label="Play the recording, then type the missing words." maxPlays={mode === "exam" ? 2 : 3} />
      <div className="rounded-xl border bg-muted/30 p-5 leading-8">
        {parts.map((p, i) => {
          const m = p.match(/^\{(\d+)\}$/);
          if (!m) return <span key={i}>{p}</span>;
          const bi = Number(m[1]) - 1;
          const val = words[bi];
          const ok = showAnswers && val && val.trim().toLowerCase() === blanks[bi].answer.toLowerCase();
          return (
            <input key={i} value={val ?? ""} onChange={e => { const next = [...words]; next[bi] = e.target.value; onChange({ kind: "blanks", words: next }); }}
              className={cn("mx-0.5 inline-block w-32 rounded-md border-b-2 bg-background px-2 py-0.5 text-center text-sm outline-none transition-colors focus:border-accent",
                showAnswers ? (ok ? "border-success text-success" : "border-destructive text-destructive") : "border-muted-foreground/60")} />
          );
        })}
      </div>
      {showAnswers && <div className="rounded-xl border border-success/30 bg-success/10 p-3 text-sm"><b>Answers:</b> {blanks.map(b => b.answer).join(" · ")}</div>}
    </div>
  );
}

// Re-order paragraphs
function ReorderWidget({ sentences, answer, onChange, showAnswers, correct }: {
  sentences: string[]; answer: AnswerPayload | null; onChange: (a: AnswerPayload | null) => void; showAnswers: boolean; correct: number[];
}) {
  const order = answer?.kind === "reorder" ? answer.order : sentences.map((_, i) => i);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    onChange({ kind: "reorder", order: next });
  };
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {order.map((si, pos) => {
          const isCorrectPos = showAnswers && correct[pos] === si;
          return (
            <div key={si} className={cn("flex items-start gap-3 rounded-xl border bg-card p-3.5 transition-all", isCorrectPos && "border-success/50 bg-success/10")}>
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">{pos + 1}</span>
              <p className="flex-1 text-sm leading-6">{sentences[si]}</p>
              <div className="flex flex-col gap-1">
                <button onClick={() => move(pos, -1)} disabled={pos === 0} className="grid h-6 w-6 place-items-center rounded-md border text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"><ChevronUp className="h-3.5 w-3.5" /></button>
                <button onClick={() => move(pos, 1)} disabled={pos === order.length - 1} className="grid h-6 w-6 place-items-center rounded-md border text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"><ChevronDown className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">Use the arrows to arrange the boxes into the original order.</p>
    </div>
  );
}

// Highlight incorrect words
function HighlightWords({ transcript, answer, onChange, audioText, mode }: {
  transcript: string; answer: AnswerPayload | null; onChange: (a: AnswerPayload | null) => void; audioText: string; mode: "practice" | "exam";
}) {
  const tokens = React.useMemo(() => transcript.split(/(\s+)/), [transcript]);
  const picked = answer?.kind === "highlight" ? new Set(answer.indices) : new Set<number>();
  const wordIdx = React.useMemo(() => {
    let wi = -1;
    return tokens.map(t => /^\s+$/.test(t) ? -1 : ++wi);
  }, [tokens]);
  const maxIdx = Math.max(...wordIdx.filter(i => i >= 0));

  const toggle = (wordIndex: number) => {
    const next = new Set(picked);
    if (next.has(wordIndex)) next.delete(wordIndex); else next.add(wordIndex);
    onChange({ kind: "highlight", indices: [...next].sort((a, b) => a - b) });
  };

  return (
    <div className="space-y-4">
      <AudioPlayer text={audioText} label="Click every word that differs from the audio." maxPlays={mode === "exam" ? 2 : 3} />
      <div className="rounded-xl border bg-muted/30 p-5 text-[15px] leading-9">
        {tokens.map((t, i) => {
          const wi = wordIdx[i];
          if (wi < 0) return <span key={i}>{t}</span>;
          const on = picked.has(wi);
          return (
            <button key={i} onClick={() => toggle(wi)}
              className={cn("rounded px-1 transition-colors",
                on ? "bg-destructive/25 text-destructive underline decoration-wavy" : "hover:bg-accent/15")}>
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Scratchpad for re-tell lecture notes
function Scratchpad({ storageKey }: { storageKey: string }) {
  const [v, setV] = React.useState("");
  React.useEffect(() => {
    try { setV(sessionStorage.getItem(storageKey) ?? ""); } catch { }
  }, [storageKey]);
  return (
    <Textarea value={v} onChange={e => { setV(e.target.value); try { sessionStorage.setItem(storageKey, e.target.value); } catch { } }}
      rows={2} placeholder="Notepad — jot keywords while you listen (not scored)…" className="bg-muted/30" />
  );
}

export { X };
