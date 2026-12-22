"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AlertCircle, Check, Trash2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface MistakeItem { id: number; question_id: number | null; type: string; skill: string; note: string; resolved: number; created_at: string }

export default function MistakesPage() {
  const [items, setItems] = React.useState<MistakeItem[] | null>(null);
  const [resolvedCount, setResolvedCount] = React.useState(0);
  const [showDone, setShowDone] = React.useState(false);

  const load = React.useCallback(async () => {
    const r = await fetch("/api/mistakes").then(x => x.json());
    setItems(r.items); setResolvedCount(r.resolvedCount);
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const resolve = async (id: number, v = true) => {
    await fetch(`/api/mistakes/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resolved: v }) });
    load();
  };
  const del = async (id: number) => { await fetch(`/api/mistakes/${id}`, { method: "DELETE" }); load(); };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-rose-500/20 to-amber-500/10 border border-warning/20"><AlertCircle className="h-5 w-5 text-warning" /></span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">Mistake Notebook</h1>
          <p className="text-sm text-muted-foreground">Weak answers are captured automatically after every exam — clear them to close the gap.</p>
        </div>
        <Badge variant="success"><Check className="h-3 w-3" /> {resolvedCount} cleared</Badge>
      </div>

      {items === null ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
      ) : items.length === 0 ? (
        <Card className="p-12 text-center">
          <Check className="mx-auto h-9 w-9 text-success/60" />
          <h2 className="mt-4 font-display text-lg font-semibold">No open mistakes</h2>
          <p className="mt-1 text-sm text-muted-foreground">Excellent — every scored answer so far met the pass threshold, or you cleared the list.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((m, i) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03, duration: 0.35 }}>
              <Card className={cn("group flex flex-wrap items-center gap-3 p-4")}>
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-destructive/10 text-destructive"><AlertCircle className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1 self-center">
                  <p className="text-sm leading-relaxed">{m.note}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {m.skill && <Badge variant="secondary" className="capitalize text-[10px]">{m.skill}</Badge>}
                    {m.type && <Badge variant="outline" className="text-[10px]">{m.type.replace(/_/g, " ")}</Badge>}
                    <span className="text-[11px] text-muted-foreground">Q#{m.question_id ?? "—"}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" className="hover:border-success hover:text-success" onClick={() => resolve(m.id)}><Check className="h-3.5 w-3.5" /> Cleared</Button>
                  <Button size="sm" variant="ghost" className="opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100" onClick={() => del(m.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
