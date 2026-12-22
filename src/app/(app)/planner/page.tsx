"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { CalendarDays, Plus, Check, Trash2, Loader2, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Dialog } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { QUESTION_META } from "@/lib/types";
import { fmtDate } from "@/lib/utils";

interface Task { id: number; title: string; skill: string | null; question_type: string | null; target_count: number; done_count: number; due_date: string | null; status: string }

export default function PlannerPage() {
  const [tasks, setTasks] = React.useState<Task[] | null>(null);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", skill: "speaking", question_type: "", target_count: 5, due_date: "" });
  const [stats, setStats] = React.useState<{ weakestSkill: string | null; streakDays: number } | null>(null);

  const load = React.useCallback(async () => {
    const r = await fetch("/api/plan").then(x => x.json());
    setTasks(r.items);
  }, []);

  React.useEffect(() => {
    load();
    fetch("/api/stats").then(r => r.json()).then(setStats).catch(() => {});
  }, [load]);

  const add = async () => {
    if (!form.title.trim()) return;
    await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setForm({ title: "", skill: "speaking", question_type: "", target_count: 5, due_date: "" }); setOpen(false); load();
  };

  const bump = async (t: Task, d: number) => {
    await fetch(`/api/plan/${t.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ done: d > 0 }) });
    load();
  };
  const del = async (id: number) => { await fetch(`/api/plan/${id}`, { method: "DELETE" }); load(); };

  const openTasks = (tasks ?? []).filter(t => t.status !== "done");
  const doneTasks = (tasks ?? []).filter(t => t.status === "done");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><CalendarDays className="h-5 w-5 text-accent" /></span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">Study Planner</h1>
          <p className="text-sm text-muted-foreground">Daily targets that turn practice into a habit — streak: {stats?.streakDays ?? 0} days.</p>
        </div>
        <Button variant="accent" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New task</Button>
      </div>

      {stats?.weakestSkill && (
        <Card className="mb-5 border-warning/25 bg-warning/5 p-4">
          <p className="inline-flex items-center gap-2 text-sm"><Target className="h-4 w-4 text-warning" /> Suggested focus: <b className="capitalize text-warning">{stats.weakestSkill}</b> — your current weakest skill.</p>
        </Card>
      )}

      {tasks === null ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
      ) : openTasks.length === 0 && doneTasks.length === 0 ? (
        <Card className="p-12 text-center">
          <CalendarDays className="mx-auto h-9 w-9 text-muted-foreground/40" />
          <h2 className="mt-4 font-display text-lg font-semibold">No tasks yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Create your first study task — e.g. &ldquo;5 Read Aloud + 5 Repeat Sentence&rdquo;.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {openTasks.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.35 }}>
              <Card className="group p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button onClick={() => bump(t, 1)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-all hover:border-success hover:bg-success/10 hover:text-success" aria-label="Done +1">
                    <Check className="h-4 w-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{t.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {t.skill && <Badge variant="secondary" className="capitalize text-[10px]">{t.skill}</Badge>}
                      {t.question_type && <Badge variant="outline" className="text-[10px]">{QUESTION_META[t.question_type as keyof typeof QUESTION_META]?.label ?? t.question_type}</Badge>}
                      {t.due_date && <span className="text-[11px] text-muted-foreground">due {fmtDate(t.due_date)}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-28">
                      <p className="mb-1 text-right text-[11px] text-muted-foreground">{t.done_count}/{t.target_count}</p>
                      <Progress value={t.done_count / t.target_count * 100} className="h-1.5" />
                    </div>
                    <Button size="sm" variant="ghost" className="opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100" onClick={() => del(t.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}

          {doneTasks.length > 0 && (
            <>
              <p className="pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completed</p>
              {doneTasks.map(t => (
                <Card key={t.id} className="flex items-center gap-3 p-4 opacity-60">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-success/15 text-success"><Check className="h-4 w-4" /></span>
                  <p className="flex-1 text-sm line-through">{t.title}</p>
                  <Badge variant="success">Done {t.done_count}/{t.target_count}</Badge>
                  <Button size="sm" variant="ghost" onClick={() => del(t.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </Card>
              ))}
            </>
          )}
        </div>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} title="New study task">
        <div className="space-y-3">
          <Input placeholder="Task title (e.g. 10 Write from Dictation)" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Select value={form.skill} onChange={e => setForm({ ...form, skill: e.target.value, question_type: "" })}>
              <option value="speaking">Speaking</option><option value="writing">Writing</option><option value="reading">Reading</option><option value="listening">Listening</option><option value="">No skill</option>
            </Select>
            <Select value={form.question_type} onChange={e => setForm({ ...form, question_type: e.target.value })}>
              <option value="">Any type</option>
              {Object.entries(QUESTION_META).filter(([, m]) => !form.skill || m.skill === form.skill).map(([code, m]) => <option key={code} value={code}>{m.label}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select value={form.target_count} onChange={e => setForm({ ...form, target_count: Number(e.target.value) })}>
              {[3, 5, 8, 10, 15, 20].map(n => <option key={n} value={n}>Target {n} items</option>)}
            </Select>
            <Input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="accent" onClick={add}><Check className="h-4 w-4" /> Add task</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
