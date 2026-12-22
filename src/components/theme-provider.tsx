"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

const Ctx = React.createContext<{ theme: "dark" | "light"; toggle: () => void }>({ theme: "dark", toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");

  React.useEffect(() => {
    const t = (localStorage.getItem("ptelab-theme") as "dark" | "light") || "dark";
    setTheme(t);
  }, []);

  const toggle = React.useCallback(() => {
    setTheme(prev => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("ptelab-theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ theme: next }) }).catch(() => {});
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = React.useContext(Ctx);
  return (
    <button onClick={toggle} aria-label="Toggle theme"
      className={className ?? "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card/60 text-muted-foreground transition-all hover:text-foreground hover:border-accent/40"}>
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
