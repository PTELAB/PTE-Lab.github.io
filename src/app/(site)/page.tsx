"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Sparkles, Mic, PenLine, BookOpen, Headphones, BarChart3, ShieldCheck, WifiOff, Cpu,
  ArrowRight, MessageSquareText, FileCheck2, FlaskConical, Play,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-provider";
import { Logo } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.21, 1.02, 0.73, 1] as const },
};

const FEATURES = [
  { icon: Sparkles, title: "AI Question Generator", desc: "Unlimited fresh PTE-style questions from your local Ollama model — or the built-in offline engine. Never run out of practice.", color: "from-violet-500/20 to-violet-500/5" },
  { icon: FileCheck2, title: "Full Mock Examinations", desc: "A blueprint-accurate mock with all 17 question types, section timers, autosaving and a scored report with per-dimension feedback.", color: "from-sky-500/20 to-sky-500/5" },
  { icon: BarChart3, title: "Deep Performance Analytics", desc: "Radar of your four skills, weekly activity, per-question-type accuracy and automatic weakness detection — all from your real data.", color: "from-emerald-500/20 to-emerald-500/5" },
  { icon: Mic, title: "Speaking Studio", desc: "Record with waveform visualization, get speech-to-text via Whisper.cpp, and compare your transcript word by word.", color: "from-fuchsia-500/20 to-fuchsia-500/5" },
  { icon: Headphones, title: "Listening Lab", desc: "Natural offline text-to-speech via Piper, dictation drills with word-level scoring and highlight-the-word exercises.", color: "from-amber-500/20 to-amber-500/5" },
  { icon: MessageSquareText, title: "Personal AI Tutor", desc: "A coach that reads your real score history and builds study plans, strategies and drills around your weak points.", color: "from-rose-500/20 to-rose-500/5" },
];

const PRINCIPLES = [
  { icon: WifiOff, title: "Works offline", desc: "Core exams, scoring and practice work with zero internet. Whisper + Piper + Ollama are optional upgrades." },
  { icon: ShieldCheck, title: "Your data never leaves", desc: "Questions and results live in a local SQLite database. No accounts, no cloud, no tracking." },
  { icon: Cpu, title: "Built for modest hardware", desc: "Runs comfortably on 8 GB RAM with integrated graphics. No heavyweight 3D, fast first paint." },
];

const QUESTION_TYPES = [
  { skill: "Speaking", items: ["Read Aloud", "Repeat Sentence", "Describe Image", "Re-tell Lecture", "Answer Short Question"] },
  { skill: "Writing", items: ["Summarize Written Text", "Write Essay"] },
  { skill: "Reading", items: ["Fill in the Blanks (R&W)", "Multiple Choice (Single/Multi)", "Re-order Paragraphs"] },
  { skill: "Listening", items: ["Summarize Spoken Text", "Fill in the Blanks", "Highlight Correct Summary", "Select Missing Word", "Highlight Incorrect Words", "Write from Dictation"] },
];

export default function LandingPage() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      {/* ------------------------------------------------ background */}
      <div className="pointer-events-none fixed inset-0 mesh-hero" />
      <div className="pointer-events-none fixed inset-0 bg-grid opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />

      {/* floating orbs */}
      <div className="pointer-events-none absolute left-[8%] top-[18%] h-64 w-64 rounded-full bg-violet-500/20 blur-3xl animate-aurora" />
      <div className="pointer-events-none absolute right-[6%] top-[10%] h-72 w-72 rounded-full bg-sky-500/15 blur-3xl animate-aurora [animation-delay:-6s]" />

      {/* ------------------------------------------------ nav */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#features" className="transition-colors hover:text-foreground">Features</a>
          <a href="#coverage" className="transition-colors hover:text-foreground">Coverage</a>
          <a href="#principles" className="transition-colors hover:text-foreground">Principles</a>
        </nav>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link href="/dashboard"><Button variant="accent" className="shadow-glow-sm">Open App <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      </header>

      {/* ------------------------------------------------ hero */}
      <section ref={ref} className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-14 md:pt-24">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-1.5 text-xs font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" /> AI-powered · 100% local · free forever
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.08 }}
            className="mx-auto max-w-4xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-6xl">
            Practice smarter.<br />
            <span className="text-gradient">Score higher.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.16 }}
            className="mx-auto mt-6 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground md:text-lg">
            A cinematic PTE Academic training platform that runs entirely on your own computer.
            Unlimited AI question generation, blueprint-accurate mock exams, transparent scoring and deep analytics — with no subscriptions, no API keys, no accounts.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.24 }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/exam/full">
              <Button size="lg" variant="accent" className="shadow-glow"> <Play className="h-4 w-4" /> Take a Full Mock Exam</Button>
            </Link>
            <Link href="/generator">
              <Button size="lg" variant="outline" className="backdrop-blur"><Sparkles className="h-4 w-4" /> Generate Questions</Button>
            </Link>
          </motion.div>

          {/* floating stat cards */}
          <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
            className="relative mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { v: "17", l: "Question types" },
              { v: "4", l: "Skill sections" },
              { v: "∞", l: "Generated questions" },
              { v: "₹0", l: "Cost. Forever." },
            ].map((s, i) => (
              <div key={i} className="glass rounded-2xl p-4 text-center card-hover" style={{ animationDelay: `${i * 0.4}s` }}>
                <p className="font-display text-2xl font-bold text-gradient brightness-150">{s.v}</p>
                <p className="mt-1 text-xs font-medium text-foreground/60">{s.l}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ------------------------------------------------ features */}
      <section id="features" className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <motion.div {...fadeUp} className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Everything a serious candidate needs</h2>
          <p className="mt-3 text-muted-foreground">Not a demo. Every button works, every score is real, every chart reads your actual attempt history.</p>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }}>
              <Card className="group relative h-full overflow-hidden border-border/70 card-hover">
                <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-60 transition-opacity group-hover:opacity-100`} />
                <div className="relative p-6">
                  <span className="inline-grid h-11 w-11 place-items-center rounded-xl border border-border/60 bg-card/80 backdrop-blur">
                    <f.icon className="h-5 w-5 text-accent" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ coverage */}
      <section id="coverage" className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <motion.div {...fadeUp} className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Complete PTE Academic coverage</h2>
          <p className="mt-3 text-muted-foreground">All four skills, every scored question format, with authentic timing and navigation.</p>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {QUESTION_TYPES.map((g, i) => {
            const icons = { Speaking: Mic, Writing: PenLine, Reading: BookOpen, Listening: Headphones } as const;
            const Icon = icons[g.skill as keyof typeof icons];
            return (
              <motion.div key={g.skill} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                <Card className="h-full p-6 card-hover">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] text-accent" />
                    <h3 className="font-display font-semibold">{g.skill}</h3>
                    <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{g.items.length}</span>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {g.items.map(it => (
                      <li key={it} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent/70" />{it}
                      </li>
                    ))}
                  </ul>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------ principles */}
      <section id="principles" className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <div className="glass overflow-hidden rounded-3xl p-8 md:p-12">
          <motion.div {...fadeUp} className="mb-10 max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Free as in freedom</h2>
            <p className="mt-3 text-muted-foreground">PTE LAB is built for personal use on your own machine. Nothing phones home, nothing is charged.</p>
          </motion.div>
          <div className="grid gap-8 md:grid-cols-3">
            {PRINCIPLES.map((p, i) => (
              <motion.div key={p.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                <p.icon className="h-6 w-6 text-accent" />
                <h3 className="mt-3 font-display font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ CTA */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-4">
        <motion.div {...fadeUp} className="relative overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-primary via-primary to-accent/30 p-10 text-center md:p-16">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-accent/25 blur-3xl" />
          <h2 className="relative font-display text-3xl font-bold md:text-5xl">Your target score starts today</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-muted-foreground">Open the dashboard, run your first full mock, and let PTE LAB map the road to 79+.</p>
          <Link href="/dashboard" className="relative mt-8 inline-block">
            <Button size="lg" variant="accent" className="shadow-glow">Enter PTE LAB <ArrowRight className="h-4 w-4" /></Button>
          </Link>
        </motion.div>
      </section>

      <footer className="relative z-10 border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        <p>PTE LAB · Personal study platform · Data stored locally in SQLite · Original question content only</p>
        <p className="mt-1">PTE Academic is a trademark of Pearson Education Ltd. PTE LAB is an independent study tool and is not affiliated with or endorsed by Pearson.</p>
      </footer>
    </div>
  );
}
