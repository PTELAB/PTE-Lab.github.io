# PTE LAB — Production Launch Document Set

**Updated: 2026-12-22 · Stage 1 COMPLETE — the code audit is done.**

---

## What happened so far

1. Your `PTE-LAB-windows.zip` was uploaded and audited — **all 74 files, read-only; nothing
   was modified**. Full results: **`AUDIT_FINDINGS.md`** (start there).
2. The headline: your PTE LAB is a genuinely well-built **offline, single-user exam platform**
   (Next.js + SQLite + Ollama + whisper.cpp/Piper) with **zero exposed secrets and zero fake
   features** — and it was *designed* that way (see its own `PROMPTS.md` build log).
3. The consequence: everything cloud (accounts, admin, payments, hosting) is greenfield, while
   your original Prompt 6 (the examination platform itself) turned out to be **~90% already
   built**. The plan was recalculated accordingly.

## The folder, in reading order

| File | Purpose |
| --- | --- |
| `AUDIT_FINDINGS.md` | **★ The full audit** — framework, features, security findings S1–S6, deployment blockers, the decided architecture |
| `CURRENT_FEATURES.md` | Every feature verified in code: ✅ working / 🔶 conditional / 🚫 greenfield, with file evidence |
| `PROJECT_ARCHITECTURE.md` | The production architecture in beginner language — what replaces what (SQLite→Supabase, Ollama→Gemini, whisper/Piper→browser APIs), the two security rooms |
| `PRODUCTION_ROADMAP.md` | Stages 0–8 recalculated for your real codebase, with gates and blockers |
| `ENVIRONMENT_VARIABLES.md` | Every production credential, where it lives, which never touch the browser |
| `DEPLOYMENT_GUIDE.md` | GitHub → Cloudflare Pages → domain, with the real build settings for your project |
| `SECURITY_CHECKLIST.md` | The pre-launch security list (now with the audit baseline) |
| `STAGE_1_ACCOUNTS_AND_REGISTRATION.md` | **Your action list** — every account to create, official URLs, what to click, what never to share |
| `UPLOAD_YOUR_PROJECT_FOR_AUDIT.md` | Historical (Stage 1 done) — kept for reference |

## Your immediate next actions

1. **Read `AUDIT_FINDINGS.md`** — five minutes, and you'll understand your own project better.
2. **Start Stage 0 registrations** (`STAGE_1_ACCOUNTS_AND_REGISTRATION.md`) — especially eSewa
   and Khalti merchant applications today; they take days and everything payment-related waits
   on them. Gemini API key takes 10 minutes and unblocks Stage 4 work.
3. **Say "start Stage 2"** when ready — I begin the production wiring on your real files:
   static export, Cloudflare-ready config, the settings-page fix, 404/error pages — with every
   change explained and nothing deleted without a reason.

## The golden rule (unchanged)

AI tools write code that **reads** secrets from environment variables. The secrets themselves
are pasted by **you** into **dashboard** settings (Cloudflare, Supabase) — never into chat,
never into source files. The full never-share list is in the registration guide, §12.
