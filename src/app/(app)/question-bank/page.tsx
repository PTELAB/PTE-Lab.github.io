"use client";

import * as React from "react";
import { FlaskConical, Loader2, Trash2, Search, Download, Filter } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { QUESTION_META, type Question } from "@/lib/types";

export default function QuestionBankPage() {
  const [questions, setQuestions] = React.useState<Question[] | null>(null);
  const [total, setTotal] = React.useState(0);
  const [skill, setSkill] = React.useState("all");
  const [type, setType] = React.useState("all");
  const [difficulty, setDifficulty] = React.useState("all");
  const [q, setQ] = React.useState("");
  const [page, setPage] = React.useState(0);
  const perPage = 24;

  const load = React.useCallback(async () => {
    const params = new URLSearchParams({ skill, type, difficulty, q, limit: String(perPage), offset: String(page * perPage) });
    const r = await fetch(`/api/questions?${params}`).then(x => x.json());
    setQuestions(r.questions); setTotal(r.total);
  }, [skill, type, difficulty, q, page]);

  React.useEffect(() => { load(); }, [load]);

  const del = async (id: number) => {
    await fetch(`/api/questions/${id}`, { method: "DELETE" });
    load();
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(questions ?? [], null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ptelab-question-bank.json";
    a.click();
  };

  const pages = Math.ceil(total / perPage);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><FlaskConical className="h-5 w-5 text-accent" /></span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">Question Bank</h1>
          <p className="text-sm text-muted-foreground">{total} questions stored locally in SQLite — seed, AI-generated and offline-generated.</p>
        </div>
        <Button variant="outline" onClick={exportJson}><Download className="h-4 w-4" /> Export view</Button>
      </div>

      {/* filters */}
      <Card className="mb-5 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[180px] flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search title, topic, content…" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} />
          </div>
          <Select className="w-36" value={skill} onChange={e => { setSkill(e.target.value); setType("all"); setPage(0); }}>
            <option value="all">All skills</option><option value="speaking">Speaking</option><option value="writing">Writing</option><option value="reading">Reading</option><option value="listening">Listening</option>
          </Select>
          <Select className="w-52" value={type} onChange={e => { setType(e.target.value); setPage(0); }}>
            <option value="all">All types</option>
            {Object.entries(QUESTION_META).filter(([, m]) => skill === "all" || m.skill === skill).map(([code, m]) => <option key={code} value={code}>{m.label}</option>)}
          </Select>
          <Select className="w-32" value={difficulty} onChange={e => { setDifficulty(e.target.value); setPage(0); }}>
            <option value="all">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </Select>
          <Badge variant="secondary" className="ml-auto"><Filter className="h-3 w-3" /> {total} result{total !== 1 ? "s" : ""}</Badge>
        </div>
      </Card>

      {questions === null ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
      ) : questions.length === 0 ? (
        <Card className="p-12 text-center text-sm text-muted-foreground">No questions match these filters.</Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {questions.map((question, i) => {
            const c = question.content as any;
            const body = c.text ?? c.sentence ?? c.question ?? c.prompt ?? c.passage ?? c.transcript ?? c.audioText?.slice(0, 120) ?? "";
            return (
              <Card key={question.id} className="group p-4 card-hover">
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">#{question.id}</span>
                  <Badge variant="secondary" className="capitalize">{question.skill}</Badge>
                  <Badge variant="outline">{QUESTION_META[question.type]?.label ?? question.type}</Badge>
                  <Badge variant={question.source === "ai" ? "accent" : question.source === "offline" ? "secondary" : "default"} className="text-[10px]">{question.source}</Badge>
                  <button onClick={() => del(question.id)} className="ml-auto text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100" aria-label="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="line-clamp-2 text-sm leading-relaxed">{String(body).slice(0, 160) || "(media/image question)"}</p>
                <p className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground"><span className="capitalize">{question.difficulty}</span>·<span>{question.topic}</span></p>
              </Card>
            );
          })}
        </div>
      )}

      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="text-xs text-muted-foreground">Page {page + 1} of {pages}</span>
          <Button variant="outline" size="sm" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
