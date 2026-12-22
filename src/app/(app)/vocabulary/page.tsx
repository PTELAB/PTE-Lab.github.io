"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { BookMarked, Plus, Trash2, Loader2, Check, RotateCcw, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Dialog } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { TOPICS } from "@/lib/types";

interface VocabItem { id: number; term: string; definition: string; example: string; tags: string; review_count: number; last_reviewed: string | null; created_at: string }

export default function VocabularyPage() {
  const [items, setItems] = React.useState<VocabItem[] | null>(null);
  const [search, setSearch] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ term: "", definition: "", example: "", tags: "" });
  const [filterTag, setFilterTag] = React.useState("all");

  const load = React.useCallback(async () => {
    const r = await fetch(`/api/vocabulary${search ? `?q=${encodeURIComponent(search)}` : ""}`).then(x => x.json());
    setItems(r.items);
  }, [search]);

  React.useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const save = async () => {
    if (!form.term.trim()) return;
    await fetch("/api/vocabulary", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setForm({ term: "", definition: "", example: "", tags: "" }); setOpen(false); load();
  };

  const del = async (id: number) => { await fetch(`/api/vocabulary/${id}`, { method: "DELETE" }); load(); };
  const review = async (id: number) => { await fetch(`/api/vocabulary/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reviewed: true }) }); load(); };

  const allTags = [...new Set((items ?? []).flatMap(i => (i.tags || "").split(",").map(t => t.trim()).filter(Boolean)))];
  const shown = filterTag === "all" ? items : (items ?? []).filter(i => (i.tags || "").includes(filterTag));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><BookMarked className="h-5 w-5 text-accent" /></span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">Vocabulary Notebook</h1>
          <p className="text-sm text-muted-foreground">Collect words from your reading and listening practice — {items?.length ?? 0} entries.</p>
        </div>
        <Button variant="accent" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add word</Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search terms and tags…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {allTags.length > 0 && (
          <Select className="w-40" value={filterTag} onChange={e => setFilterTag(e.target.value)}>
            <option value="all">All tags</option>
            {allTags.map(t => <option key={t} value={t}>{t}</option>)}
          </Select>
        )}
      </div>

      {items === null ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
      ) : shown!.length === 0 ? (
        <Card className="p-12 text-center">
          <BookMarked className="mx-auto h-9 w-9 text-muted-foreground/40" />
          <h2 className="mt-4 font-display text-lg font-semibold">Your notebook is empty</h2>
          <p className="mt-1 text-sm text-muted-foreground">Add the academic words you meet while practicing — with your own example sentence.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {shown!.map((v, i) => (
            <motion.div key={v.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03, duration: 0.35 }}>
              <Card className="group p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-semibold">{v.term}</h3>
                      {(v.tags || "").split(",").filter(Boolean).map((t, ti) => <Badge key={ti} variant="accent" className="text-[10px]">{t.trim()}</Badge>)}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{v.definition}</p>
                    {v.example && <p className="mt-1.5 border-l-2 border-accent/40 pl-2.5 text-sm italic text-muted-foreground">&ldquo;{v.example}&rdquo;</p>}
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button size="sm" variant="ghost" onClick={() => review(v.id)} title="Mark reviewed"><RotateCcw className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => del(v.id)} className="hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
                {v.review_count > 0 && <p className="mt-2 text-[11px] text-muted-foreground">Reviewed {v.review_count}×</p>}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} title="New vocabulary entry">
        <div className="space-y-3">
          <Input placeholder="Term (e.g. mitigate)" value={form.term} onChange={e => setForm({ ...form, term: e.target.value })} />
          <Textarea placeholder="Definition in your own words…" value={form.definition} onChange={e => setForm({ ...form, definition: e.target.value })} rows={2} />
          <Textarea placeholder="Example sentence…" value={form.example} onChange={e => setForm({ ...form, example: e.target.value })} rows={2} />
          <Input placeholder="Tags (comma separated, e.g. environment, essay)" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="accent" onClick={save}><Check className="h-4 w-4" /> Save word</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
