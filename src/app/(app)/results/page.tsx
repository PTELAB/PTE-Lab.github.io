"use client";

import * as React from "react";
import Link from "next/link";
import { Library, FileCheck2, ArrowRight, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fmtDateTime, pteBandColor } from "@/lib/utils";

interface SessionRow { id: number; mode: string; label: string; status: string; overall_score: number | null; started_at: string; completed_at: string | null; answered: number; questionCount: number }

export default function ResultsPage() {
  const [sessions, setSessions] = React.useState<SessionRow[] | null>(null);

  React.useEffect(() => {
    fetch("/api/exams").then(r => r.json()).then(j => setSessions(j.sessions)).catch(() => setSessions([]));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><Library className="h-5 w-5 text-accent" /></span>
        <div>
          <h1 className="font-display text-2xl font-bold">Examination Results</h1>
          <p className="text-sm text-muted-foreground">Every attempt is scored and stored locally in SQLite.</p>
        </div>
      </div>

      {sessions === null ? (
        <div className="grid place-items-center py-24"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
      ) : sessions.length === 0 ? (
        <Card className="p-12 text-center">
          <FileCheck2 className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <h2 className="mt-4 font-display text-lg font-semibold">No examinations yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Take your first mock exam to unlock score reports and analytics.</p>
          <Link href="/exam/full" className="mt-5 inline-block"><Badge variant="accent">Start a Full Mock →</Badge></Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map(s => (
            <Link key={s.id} href={`/results/${s.id}`}>
              <Card className="flex flex-wrap items-center gap-4 p-4 card-hover">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl font-display text-lg font-bold"
                  style={{ background: s.overall_score ? pteBandColor(s.overall_score) + "22" : "var(--muted)", color: s.overall_score ? pteBandColor(s.overall_score) : "var(--muted-foreground)" }}>
                  {s.status === "completed" ? s.overall_score ?? "—" : "…"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.mode} · started {fmtDateTime(s.started_at)} · {s.answered}/{s.questionCount} answered
                  </p>
                </div>
                {s.status === "completed"
                  ? <Badge variant="success">Completed</Badge>
                  : s.status === "in_progress"
                    ? <Badge variant="warning">In progress</Badge>
                    : <Badge variant="secondary">{s.status}</Badge>}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
