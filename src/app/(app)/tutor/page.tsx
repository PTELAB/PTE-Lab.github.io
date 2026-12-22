"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquareText, Send, Loader2, Cpu, WifiOff, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Msg { role: "user" | "assistant"; content: string }

const SUGGESTIONS = [
  "Build me a 30-minute study plan for today",
  "How am I progressing? What's my weakest area?",
  "Give me a strategy for Write from Dictation",
  "How should I structure the PTE essay?",
];

export default function TutorPage() {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [aiOnline, setAiOnline] = React.useState<boolean | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    fetch("/api/system/status").then(r => r.json()).then(j => setAiOnline(j.ollama.reachable)).catch(() => setAiOnline(false));
  }, []);

  React.useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setLoading(true);
    try {
      const r = await fetch("/api/tutor", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const j = await r.json();
      setMessages([...next, { role: "assistant", content: j.reply || "…" }]);
      if (aiOnline === null) setAiOnline(j.aiUsed);
    } catch {
      setMessages([...next, { role: "assistant", content: "Something interrupted the local engine. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-3.5rem)] max-w-4xl flex-col px-4 py-6 lg:h-dvh">
      {/* header */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-sky-500/10 border border-accent/20"><MessageSquareText className="h-5 w-5 text-accent" /></span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">AI Tutor</h1>
          <p className="text-sm text-muted-foreground">Knows your real score history and builds plans around it.</p>
        </div>
        {aiOnline !== null && (
          <Badge variant={aiOnline ? "success" : "warning"}>
            {aiOnline ? <Cpu className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {aiOnline ? "Ollama connected" : "Offline coach mode"}
          </Badge>
        )}
      </div>

      {/* messages */}
      <Card className="flex flex-1 flex-col overflow-hidden">
        <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto p-5 scrollbar-thin">
          {messages.length === 0 && (
            <div className="grid h-full place-items-center text-center">
              <div>
                <div className="mx-auto w-fit rounded-2xl bg-gradient-to-br from-violet-500/15 to-sky-500/5 p-5"><Sparkles className="h-7 w-7 text-accent" /></div>
                <h2 className="mt-4 font-display text-lg font-semibold">Ask anything about your PTE prep</h2>
                <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">The tutor reads your dashboard data — streaks, weak skills, exam history — and answers with specific advice.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => send(s)}
                      className="rounded-full border border-border px-3.5 py-1.5 text-xs text-muted-foreground transition-all hover:border-accent/50 hover:text-foreground">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
                  m.role === "user" ? "rounded-br-md bg-gradient-to-br from-violet-500 to-sky-500 text-white shadow-glow-sm" : "rounded-bl-md border bg-muted/50")}>
                  {m.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border bg-muted/50 px-4 py-3">
                {[0, 1, 2].map(i => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: `${i * 0.15}s` }} />)}
              </div>
            </motion.div>
          )}
        </div>

        {/* input */}
        <div className="border-t p-3">
          <form className="flex gap-2" onSubmit={e => { e.preventDefault(); send(); }}>
            <input value={input} onChange={e => setInput(e.target.value)}
              placeholder="Ask about strategy, scores, plans or any question type…"
              className="h-11 flex-1 rounded-xl border bg-background/60 px-4 text-sm outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent/40" />
            <Button type="submit" variant="accent" className="h-11 w-11 shrink-0 p-0 shadow-glow-sm" disabled={loading || !input.trim()} aria-label="Send">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
