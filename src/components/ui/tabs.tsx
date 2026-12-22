"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TabsProps { value: string; onValueChange: (v: string) => void; className?: string; children: React.ReactNode }
interface TabListProps { className?: string; children: React.ReactNode }
interface TabProps { value: string; className?: string; children: React.ReactNode }
interface TabPanelProps { value: string; active: string; className?: string; children: React.ReactNode }

const TabsCtx = React.createContext<{ value: string; setValue: (v: string) => void }>({ value: "", setValue: () => {} });

export function Tabs({ value, onValueChange, className, children }: TabsProps) {
  return <TabsCtx.Provider value={{ value, setValue: onValueChange }}><div className={className}>{children}</div></TabsCtx.Provider>;
}

export function TabsList({ className, children }: TabListProps) {
  return <div role="tablist" className={cn("inline-flex items-center gap-1 rounded-xl bg-muted/70 p-1", className)}>{children}</div>;
}

export function TabsTrigger({ value, className, children }: TabProps) {
  const { value: active, setValue } = React.useContext(TabsCtx);
  const isActive = active === value;
  return (
    <button type="button" role="tab" aria-selected={isActive}
      onClick={() => setValue(value)}
      className={cn("inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none",
        isActive ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
        className)}>
      {children}
    </button>
  );
}

export function TabsContent({ value, active, className, children }: TabPanelProps) {
  if (value !== active) return null;
  return <div role="tabpanel" className={cn("mt-4 animate-fade-up", className)}>{children}</div>;
}

// Simple dialog
export function Dialog({ open, onClose, className, children, title }: { open: boolean; onClose: () => void; className?: string; children: React.ReactNode; title?: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("relative z-10 w-full max-w-lg rounded-2xl border bg-card p-6 shadow-lifted animate-fade-up", className)}>
        {title && <h3 className="mb-3 font-display text-lg font-semibold">{title}</h3>}
        {children}
      </div>
    </div>
  );
}
