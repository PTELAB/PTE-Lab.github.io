"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Sparkles, Mic, PenLine, BookOpen, Headphones, FileCheck2, SlidersHorizontal,
  BarChart3, MessageSquareText, Library, BookMarked, AlertCircle, CalendarDays, Settings2,
  Menu, X, ChevronRight, FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-provider";

const NAV_GROUPS: { label: string; items: { href: string; label: string; icon: React.ElementType }[] }[] = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/analytics", label: "Performance", icon: BarChart3 },
    ],
  },
  {
    label: "Practice",
    items: [
      { href: "/generator", label: "AI Generator", icon: Sparkles },
      { href: "/practice/speaking", label: "Speaking", icon: Mic },
      { href: "/practice/writing", label: "Writing", icon: PenLine },
      { href: "/practice/reading", label: "Reading", icon: BookOpen },
      { href: "/practice/listening", label: "Listening", icon: Headphones },
    ],
  },
  {
    label: "Examinations",
    items: [
      { href: "/exam/full", label: "Full Mock Exam", icon: FileCheck2 },
      { href: "/exam/custom", label: "Custom Exam", icon: SlidersHorizontal },
      { href: "/results", label: "Results", icon: Library },
    ],
  },
  {
    label: "Study Tools",
    items: [
      { href: "/tutor", label: "AI Tutor", icon: MessageSquareText },
      { href: "/question-bank", label: "Question Bank", icon: FlaskConical },
      { href: "/vocabulary", label: "Vocabulary", icon: BookMarked },
      { href: "/mistakes", label: "Mistake Notebook", icon: AlertCircle },
      { href: "/planner", label: "Study Planner", icon: CalendarDays },
    ],
  },
  {
    label: "System",
    items: [{ href: "/settings", label: "Settings & AI", icon: Settings2 }],
  },
];

export function Logo({ small }: { small?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 text-white shadow-glow-sm transition-transform group-hover:scale-105">
        <FlaskConical className="h-4.5 w-4.5 h-[18px] w-[18px]" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-bold tracking-tight">PTE LAB</span>
        {!small && <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Practice smarter</span>}
      </span>
    </Link>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/60 px-5">
        <Logo />
        {onNavigate && (
          <button className="lg:hidden text-muted-foreground hover:text-foreground" onClick={onNavigate} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4">
        {NAV_GROUPS.map(group => (
          <div key={group.label} className="mb-5 last:mb-1">
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map(item => {
                const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link href={item.href} onClick={onNavigate}
                      className={cn(
                        "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-all",
                        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}>
                      {active && (
                        <motion.span layoutId="nav-active" className="absolute inset-0 rounded-lg border border-accent/25 bg-gradient-to-r from-accent/15 to-sky-500/10 shadow-glow-sm"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                      )}
                      <Icon className={cn("relative z-10 h-4 w-4 shrink-0 transition-colors", active && "text-accent")} />
                      <span className="relative z-10">{item.label}</span>
                      {active && <ChevronRight className="relative z-10 ml-auto h-3.5 w-3.5 text-accent" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 border-t border-border/60 p-3">
        <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
          <span className="text-xs text-muted-foreground">100% local & free</span>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  return (
    <div className="min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border/60 bg-card/50 backdrop-blur-xl lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/60 bg-card/80 px-4 backdrop-blur-xl lg:hidden">
        <Logo small />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={() => setMobileOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted-foreground" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-[270px] border-r border-border bg-card lg:hidden">
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="lg:pl-64">{children}</main>
    </div>
  );
}
