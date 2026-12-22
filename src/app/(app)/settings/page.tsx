"use client";

import * as React from "react";
import { Settings2, Cpu, Loader2, Check, RefreshCw, Mic2, Volume2, Database, CircleAlert, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Switch, Label } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import type { AppSettings } from "@/lib/types";

export default function SettingsPage() {
  const [s, setS] = React.useState<AppSettings | null>(null);
  const [models, setModels] = React.useState<string[]>([]);
  const [aiOk, setAiOk] = React.useState<boolean | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [status, setStatus] = React.useState<any>(null);
  const [tab, setTab] = React.useState("profile");

  React.useEffect(() => {
    try { const t = localStorage.getItem("ptelab-settab"); if (t) setTab(t); } catch {}
    fetch("/api/settings").then(r => r.json()).then(setS).catch(() => {});
    fetch("/api/system/status").then(r => r.json()).then(setStatus).catch(() => {});
  }, []);

  const put = async () => {
    setSaving(true); setSaved(false);
    const r = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) }).then(x => x.json());
    setS(r.settings); setModels(r.models); setAiOk(r.aiReachable);
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (!s) return <div className="grid place-items-center py-24"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>;

  const set = (patch: Partial<AppSettings>) => setS({ ...s, ...patch });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><Settings2 className="h-5 w-5 text-accent" /></span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">Settings &amp; AI</h1>
          <p className="text-sm text-muted-foreground">Everything runs on your machine — these settings never leave it.</p>
        </div>
        <Button variant="accent" onClick={put} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
          {saving ? "Saving…" : saved ? "Saved!" : "Save settings"}
        </Button>
      </div>

      <Tabs value={tab} onValueChange={v => { setTab(v); try { localStorage.setItem("ptelab-settab", v); } catch {} }}>
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="ai"><Cpu className="h-3.5 w-3.5" /> AI Models</TabsTrigger>
          <TabsTrigger value="audio"><Mic2 className="h-3.5 w-3.5" /> Audio</TabsTrigger>
          <TabsTrigger value="data"><Database className="h-3.5 w-3.5" /> Data</TabsTrigger>
        </TabsList>

        {/* ------------------------------------------------ profile */}
        <TabsContent value="profile" active={tab}>
          <Card className="p-6 space-y-5">
            <div>
              <Label className="mb-1.5 block">Display name</Label>
              <Input value={s.studentName} onChange={e => set({ studentName: e.target.value })} placeholder="Your name" />
            </div>
            <div>
              <Label className="mb-1.5 block">Daily goal (questions)</Label>
              <Select value={s.dailyGoal} onChange={e => set({ dailyGoal: Number(e.target.value) })}>
                {[5, 10, 15, 20, 30, 50].map(n => <option key={n} value={n}>{n} questions / day</option>)}
              </Select>
              <p className="mt-1.5 text-xs text-muted-foreground">Feeds the daily goal ring on your dashboard.</p>
            </div>
          </Card>
        </TabsContent>

        {/* ------------------------------------------------ AI models */}
        <TabsContent value="ai" active={tab}>
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={aiOk ?? status?.ollama?.reachable ? "success" : "warning"}>
                <Cpu className="h-3 w-3" />
                {aiOk ?? status?.ollama?.reachable ? "Ollama reachable" : "Ollama not detected"}
              </Badge>
              <a href="https://ollama.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">Install Ollama (free) <ExternalLink className="h-3 w-3" /></a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1.5 block">Ollama server URL</Label>
                <Input value={s.aiBaseUrl} onChange={e => set({ aiBaseUrl: e.target.value })} placeholder="http://localhost:11434" />
              </div>
              <div>
                <Label className="mb-1.5 block">Generation model</Label>
                <Input value={s.aiModel} onChange={e => set({ aiModel: e.target.value })} placeholder="llama3.2" list="model-list" />
                <datalist id="model-list">{models.map(m => <option key={m} value={m} />)}</datalist>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Recommended for 8 GB RAM: <code className="rounded bg-muted px-1">ollama pull llama3.2</code> (3B) or <code className="rounded bg-muted px-1">qwen2.5:3b</code>.
              Pull a model in a terminal, then it appears here automatically.
            </p>
            {models.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Installed models</p>
                <div className="flex flex-wrap gap-1.5">
                  {models.map(m => (
                    <button key={m} onClick={() => set({ aiModel: m })}
                      className={`rounded-full border px-3 py-1 text-xs transition-all ${s.aiModel === m ? "border-accent bg-accent/15 text-accent" : "border-border text-muted-foreground hover:border-accent/40"}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between rounded-xl border p-4">
              <div>
                <p className="text-sm font-medium">Use AI when available</p>
                <p className="text-xs text-muted-foreground">When off (or Ollama down), the rubric engine and template generator handle everything offline.</p>
              </div>
              <Switch checked={s.aiEnabled} onCheckedChange={v => set({ aiEnabled: v })} />
            </div>
            <Button variant="outline" onClick={put}>
              <RefreshCw className="h-4 w-4" /> Test connection &amp; refresh models
            </Button>
          </Card>
        </TabsContent>

        {/* ------------------------------------------------ audio */}
        <TabsContent value="audio" active={tab}>
          <Card className="p-6 space-y-6">
            <div>
              <div className="mb-3 flex items-center gap-2"><Mic2 className="h-4 w-4 text-accent" /><h3 className="font-display font-semibold">Speech-to-text — whisper.cpp</h3>
                <Badge variant={status?.whisper?.configured ? "success" : "secondary"}>{status?.whisper?.configured ? "configured" : "not configured"}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label className="mb-1.5 block">whisper-cli / main executable path</Label><Input value={s.whisperBin} onChange={e => set({ whisperBin: e.target.value })} placeholder="C:\\ptelab\\whisper\\whisper-cli.exe" /></div>
                <div><Label className="mb-1.5 block">Model file (.bin)</Label><Input value={s.whisperModel} onChange={e => set({ whisperModel: e.target.value })} placeholder="C:\\ptelab\\whisper\\ggml-base.en.bin" /></div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Download from the official whisper.cpp releases (free). Recommended for your hardware: <b>base.en</b> (~150 MB).
                Without whisper.cpp, speaking answers use the browser&apos;s built-in speech recognition — still fully local.
              </p>
            </div>

            <div className="border-t pt-5">
              <div className="mb-3 flex items-center gap-2"><Volume2 className="h-4 w-4 text-accent" /><h3 className="font-display font-semibold">Text-to-speech — Piper</h3>
                <Badge variant={status?.piper?.configured ? "success" : "secondary"}>{status?.piper?.configured ? "configured" : "not configured"}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label className="mb-1.5 block">piper executable path</Label><Input value={s.piperBin} onChange={e => set({ piperBin: e.target.value })} placeholder="C:\\ptelab\\piper\\piper.exe" /></div>
                <div><Label className="mb-1.5 block">Voice file (.onnx)</Label><Input value={s.piperVoice} onChange={e => set({ piperVoice: e.target.value })} placeholder="C:\\ptelab\\piper\\en_US-amy-medium.onnx" /></div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Download Piper from its official releases and one English voice (~60 MB). Without Piper, listening audio uses your browser voices.
              </p>
            </div>

            <div className="rounded-xl border border-accent/25 bg-accent/5 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <p className="mb-1 inline-flex items-center gap-1.5 font-semibold text-accent"><CircleAlert className="h-3.5 w-3.5" /> Zero-install audio also works</p>
              The app detects what exists. Browser speech recognition + browser voices cover every question type on Windows (Chrome/Edge) without any downloads.
            </div>
          </Card>
        </TabsContent>

        {/* ------------------------------------------------ data */}
        <TabsContent value="data" active={tab}>
          <Card className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { l: "Questions", v: status?.db?.questions ?? "—" },
                { l: "Attempts", v: status?.db?.attempts ?? "—" },
                { l: "Exams", v: status?.db?.exams ?? "—" },
                { l: "Vocabulary", v: status?.db?.vocabulary ?? "—" },
              ].map(x => (
                <div key={x.l} className="rounded-xl border bg-muted/40 p-4 text-center">
                  <p className="font-display text-2xl font-bold">{x.v}</p>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{x.l}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Your data lives in <code className="rounded bg-muted px-1.5 py-0.5 text-xs">data/ptelab.db</code> (SQLite). Back it up by copying the file; delete it to reset everything.
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              PTE LAB v1.0.0 · Original question content · Not affiliated with Pearson PTE Academic.
              Built with Next.js, better-sqlite3, WaveSurfer.js, framer-motion and recharts; optional whisper.cpp and Piper integrations under their MIT/AGPL-compatible licenses.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
