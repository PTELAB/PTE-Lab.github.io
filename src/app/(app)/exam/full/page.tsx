"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, Clock, Loader2, ShieldCheck, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExamRunner } from "@/components/exam/exam-runner";
import type { Question } from "@/lib/types";

export default function FullExamPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [session, setSession] = React.useState<{ sessionId: number; questions: Question[] } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const start = async () => {
    setLoading(true); setError(null);
    try {
      const r = await fetch("/api/exam/start", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "full", label: "Full Mock Examination" }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed to start");
      setSession(j);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  if (session) {
    return <ExamRunner questions={session.questions} sessionId={session.sessionId} mode="exam" label="Full Mock Examination" durationMin={120} />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 text-center">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-sky-500 text-white shadow-glow"><FileCheck2 className="h-6 w-6" /></span>
        <h1 className="font-display text-3xl font-bold">Full Mock Examination</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">A blueprint-accurate simulation covering all four skills and every question format, with a 120-minute total timer.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: Clock, title: "120 minutes", desc: "Timed like the real exam — auto-submits at zero." },
          { icon: ShieldCheck, title: "Blueprint format", desc: "Speaking & Writing → Reading → Listening, with official-style navigation." },
          { icon: Zap, title: "Instant scoring", desc: "Objective items scored deterministically; open answers via rubric + optional AI." },
        ].map((f, i) => (
          <Card key={i} className="p-5 text-center card-hover">
            <f.icon className="mx-auto h-5 w-5 text-accent" />
            <h3 className="mt-2 font-display font-semibold">{f.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.desc}</p>
          </Card>
        ))}
      </div>

      {error && <p className="mt-6 rounded-lg bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">{error}</p>}

      <Button size="lg" variant="accent" className="mx-auto mt-8 block shadow-glow" onClick={start} disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCheck2 className="h-4 w-4" />}
        {loading ? "Assembling exam…" : "Begin Full Mock Exam"}
      </Button>
      <p className="mt-4 text-center text-xs text-muted-foreground">Tip: grab water and paper for notes, wear headphones, and give yourself one uninterrupted sitting.</p>
    </div>
  );
}
