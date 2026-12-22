# PTE LAB — AUDIT FINDINGS (Stage 1, completed 2026-12-22)

**Scope:** every one of the 74 files in the uploaded `PTE-LAB-windows.zip` was inventoried; the
core libraries, API routes, audio stack and AI layer were read line-by-line. Nothing in your
project was modified — this was a read-only audit, exactly as you asked.

---

## 1. What PTE LAB is today (the headline finding)

Your existing PTE LAB is a **deliberately offline, single-user, zero-cost personal study app** —
and a well-built one. Its own build log (`PROMPTS.md`) states the hard rules it was built with:
*"Zero paid services, subscriptions, API keys, credit cards or cloud calls. Everything runs on
my machine."*

That design explains everything the audit found:

- ✅ **It is genuinely excellent as a practice tool** — real exam engine, real scoring, real
  audio pipeline, no fake data.
- ⚠️ **It cannot be "put online" as-is** — there are no accounts, no login, and one shared
  local database. Hosted as-is, every visitor would share one database and anyone could read
  or erase everyone's results. Nothing is *broken* — accounts simply don't exist yet.
- The production work (Prompts 3–5 of your collection: accounts, admin, payments) is
  **greenfield**, while the examination platform itself (Prompt 6) is **already built**.

## 2. Framework, language, libraries (Prompt 1, item 2)

| Layer | What it is |
| --- | --- |
| Framework | **Next.js 15.1 (App Router)** — a full-stack framework: React pages *plus* server API routes in one project |
| Language | TypeScript 5.7 throughout (`strict`, build errors enforced) |
| UI | React 19, Tailwind CSS 3.4, hand-rolled shadcn-style components (cva + tailwind-merge), framer-motion 12 animations, lucide-react icons, recharts 2.15 charts |
| Audio | WaveSurfer.js 7.8 waveforms, browser MediaRecorder API |
| Database | **better-sqlite3 12** — a local SQLite file (`data/ptelab.db`, WAL mode) |
| AI | **Ollama** on `localhost:11434` (default model `llama3.2`) — local, free, key-less |
| Build scripts | Windows-only helpers: `setup.bat`, `start.bat`, `doctor.bat`, `install-ai.bat` |

Design identity (confirmed in `globals.css`/`tailwind.config.ts` and the build log): deep navy
primary, electric violet accent, Sora display + Inter body fonts, premium dark mode default,
glass cards, aurora hero, "Practice Smarter. Score Higher." tagline — **all preserved in
production, per your rules**.

## 3. Authentication, AI, test, scoring, storage implementations (item 3)

| Area | Implementation | Verdict |
| --- | --- | --- |
| Authentication | **None exists.** No login page, no users table, no sessions. Single-user by design | Real absence — greenfield work |
| AI | `src/lib/ai/ollama.ts` — genuine HTTP client (timeouts, model listing, JSON extraction). Question generation (`generator.ts`) with strict per-type validation and retry; evaluation (`evaluator.ts`) blends **55% AI / 45% deterministic rubric**; tutor chat (`tutor.ts`) | Real, well-engineered |
| Test engine | `exam-runner.tsx` + `question-card.tsx`: full mock blueprint (17 types, counts fixed per blueprint in `server/app.ts`), per-question + total timers with auto-submit, question palette, sessionStorage autosave | Real |
| Scoring | `scoring/engine.ts` (~230 lines): deterministic objective scoring with PTE-style partial credit (adjacent-pair credit for re-order, wrong-choice penalties for multi-MCQ, false-alarm penalty for highlight-incorrect), transparent rubric for open responses, 0–100 → 10–90 PTE-scale mapping | Real, honest ("study estimate" labeling) |
| Storage | SQLite: `settings, questions, exam_sessions, attempts, vocabulary, mistakes, study_tasks, daily_activity` (9 tables, indexed, foreign keys on) | Real, small, clean |

## 4. Functional vs UI-demonstration (item 4)

**No mock data, no decorative buttons, no fake analytics were found.** The build log's rule
"Every button works. Charts read real attempt data. No mock numbers" was enforced — verified
against the scoring engine, the 15 API routes, the stats aggregator (`overviewStats()` reads
SQL aggregates), the recorder cascade and the generator. Honest empty states are built in.
The only *conditional* features are the optional local AI/audio binaries (below).

## 5. Security findings (item 5)

**Exposed credentials: none.** A full-repo scan found no API keys, tokens, passwords or
secrets — because the app uses none (it is key-less by design). No `.env` file ships in the
zip; `.gitignore` correctly excludes `.env*` and `data/*.db`; the `data/` folder arrived empty.

**Structural vulnerabilities *for public hosting*** (each becomes a Stage 3–5 work item — none
exist to exploit as long as the app stays on your PC):

| # | Finding | Severity (if hosted as-is) | Fix stage |
| --- | --- | --- | --- |
| S1 | No authentication — all API routes open to anyone | Critical | Stage 3 |
| S2 | One shared database — every visitor sees/edits all data | Critical | Stage 3 |
| S3 | AI routes unauthenticated (Ollama calls with no user check) | High | Stage 4 |
| S4 | No rate limiting on any route | High | Stage 3/4 |
| S5 | `eslint.ignoreDuringBuilds: true` masks code-quality issues | Low | Stage 2 |
| S6 | Windows `.bat` scripts assume a personal PC — not part of server deployment | Info | Stage 2 (leave in repo, harmless) |

## 6. Does a backend exist? (item 6)

**Yes** — 15 Next.js API route handlers under `src/app/api/` (exams, questions, mistakes,
plan, settings, stats, stt, tts, tutor, vocabulary, system status). This is a full-stack app,
not a static site — which is exactly why "drag the folder onto Cloudflare Pages" cannot work
(item 7).

## 7. Cloudflare Pages / Workers deployability (item 7)

**Not deployable to Cloudflare Pages/Workers as-is.** Three hard blockers, all verified in code:

1. `better-sqlite3` is a native Node module (needs a filesystem and a Node process).
2. STT/TTS routes spawn local binaries via `child_process` (whisper.cpp, Piper, ffmpeg).
3. Next.js server routes need the Node.js runtime; Pages serves static assets + Workers JS, not Node processes.

**Recommended production path (decided):**
**Next.js static export → Cloudflare Pages** (frontend, brand and animations preserved) +
**Supabase** for auth/database/storage + **Supabase Edge Functions** for server secrets +
**Gemini API** replacing Ollama. Feasibility is strong because the audit confirmed your pages
are already client components fetching via API routes — only one page (`settings`) reads the
DB server-side. The API-route logic maps onto Supabase as follows:

| Current (local) | Production (cloud) |
| --- | --- |
| SQLite CRUD via 15 API routes | Browser → Supabase client (Postgres + Row Level Security) |
| Ollama generation/evaluation/tutor | Gemini via Edge Function proxy (same JSON contracts, same 55/45 blend design) |
| whisper.cpp → browser Web Speech → manual | Browser Web Speech API as primary (already your built-in fallback), cloud STT optional later |
| Piper TTS → browser voices | Browser SpeechSynthesis (already your fallback) + **pre-generated audio files** for listening items stored in Supabase Storage |
| `better-sqlite3` schema (9 tables) | Same schema ported to Supabase Postgres + business tables (users, plans, payments…) |

**Plan B (if static export hits a wall in Stage 2):** keep the Next.js server and host it on a
Node platform (Railway/Render, ~$5–10/month) with Supabase Postgres swapped in for SQLite.
Same app, monthly cost, more ops. We try A first because it matches your architecture goals
and costs nothing monthly.

## 8. Missing environment variables and services (item 8)

The current app needs **zero** credentials — there is nothing to leak. Production needs the
full inventory in `ENVIRONMENT_VARIABLES.md` (Supabase keys, Gemini key, gateway secrets,
email, Turnstile, GA4) — none of which exist yet, and **no external service has been
connected, because none of the credentials have been provided yet** (per your rule, nothing
is claimed connected).

## 9 & 10. Architecture explanation and implementation plan

→ `PROJECT_ARCHITECTURE.md` (updated to the decided path) and `PRODUCTION_ROADMAP.md`
(recalculated for this codebase). The single most important strategic consequence of this
audit: **your original Prompt 6 (examination platform) is ~90% already built** — the roadmap's
weight moves to accounts, payments, admin and the cloud migration.
