# PTE LAB — PROJECT ARCHITECTURE (finalized after code audit, 2026-12-22)

The audit (see `AUDIT_FINDINGS.md`) settled every open question. Your current app is a
**Next.js full-stack app running locally** (SQLite + Ollama + whisper.cpp + Piper). This
document explains — in beginner language — how that exact app becomes a **public, multi-user,
subscription platform** while keeping its design, exam engine and scoring engine intact.

---

## 1. The architecture in one picture

```
                    ┌──────────────────────────────┐
                    │        YOUR STUDENTS          │
                    │  phone / tablet / desktop     │
                    └──────────────┬───────────────┘
                                   │ HTTPS (always encrypted)
                    ┌──────────────▼───────────────┐
                    │   CLOUDFLARE PAGES            │
                    │  static export of your        │
                    │  Next.js frontend             │
                    │  (all UI/components/animations│
                    │   preserved exactly)          │
                    └───────┬──────────────┬───────┘
        reads/writes own    │              │  needs a secret?
        rows only (RLS)     │              │
                    ┌───────▼──────────┐  ┌▼─────────────────────────┐
                    │  SUPABASE        │  │ SUPABASE EDGE FUNCTIONS  │
                    │  Auth (students, │  │ (server-side code,       │
                    │  admins)         │  │  holds ALL secrets)      │
                    │  PostgreSQL      │◄─┤ • GEMINI_API_KEY         │
                    │  + Row Level     │  │ • eSewa / Khalti /       │
                    │  Security        │  │   Fonepay secrets        │
                    │  Storage (audio, │  │ • RESEND_API_KEY         │
                    │  listening files)│  │ • payment verification   │
                    └──────────────────┘  │ • subscription activation│
                                          └───────┬─────────┬────────┘
                                                  │         │
                                        GEMINI ◄──┘         └──► eSewa / Khalti /
                                        (AI feedback,            Fonepay / Resend
                                        question generation,     (payment gateways,
                                        tutor)                    transaction verify)
```

## 2. Why each piece — and what replaces what

| Current (local app) | Production (cloud) | Why the change |
| --- | --- | --- |
| Next.js dev server on your PC | **Next.js static export on Cloudflare Pages** | Your pages are already client components (audit-verified: 23 `"use client"` components, 20 client-side `fetch` call sites) — exporting the frontend to a free global CDN is the natural fit, and it matches your master prompt's hosting choice. HTTPS, custom domain, preview deployments included. |
| SQLite file via better-sqlite3 | **Supabase PostgreSQL + Row Level Security** | A single shared file cannot serve many students safely. Postgres + RLS enforces "a student can only touch their own rows" at the database level. Your 9-table schema ports nearly 1:1; the business tables (plans, payments, subscriptions…) are added. |
| No accounts | **Supabase Auth** (email verification, password reset, sessions) | The entire student/admin account system your Prompt 3 requires. |
| Ollama on `localhost:11434` | **Gemini API called only from Edge Functions** | Ollama runs on a PC's GPU — it cannot run on Cloudflare/Supabase. Gemini replaces it as the cloud brain. Your generator's strict JSON validation, the 55/45 evaluation blend and the tutor design all carry over — only the model behind them changes. Free tier exists; key from `aistudio.google.com/app/apikey`. |
| whisper.cpp (STT) via `child_process` | **Browser Web Speech API — already your built-in fallback** | Serverless platforms cannot spawn local binaries. Your recorder already has the browser-transcription + manual-typing cascade built in, so nothing is lost. A cloud STT can be added later if students on Safari need better accuracy. |
| Piper (TTS) via `child_process` | **Browser SpeechSynthesis (already built) + pre-generated audio files in Supabase Storage** | Same reason as above. Listening-question audio is generated once (e.g., with Piper while building content, or a cloud TTS) and stored as real audio files — this is actually *better* for students than runtime synthesis: consistent voices, instant playback. |
| 15 API routes (CRUD) | **Direct browser → Supabase calls, protected by RLS** | The audit showed your routes are thin CRUD wrappers. Supabase's client library does the same job from the browser, with the database itself enforcing who-may-touch-what. |
| AI/payment routes needing secrets | **Supabase Edge Functions** | Anything that must keep a secret (Gemini key, gateway keys) or move money (payment verification) runs server-side here. |

## 3. The two security boundaries (the most important idea)

**Room 1 — the browser (public).** Everything a student's device downloads. Must be assumed
visible to everyone. Safe because the only key here is the Supabase *anon* key, which can do
nothing the database's RLS rules don't allow.

**Room 2 — the server (private).** Edge Functions hold the service-role key and all
payment/AI/email secrets. Only Room 2 may: verify payments with the gateway, activate
subscriptions, call Gemini with your key, promote admins, write audit logs.

Every AI-built app that leaks its key put the key in Room 1. This architecture makes that
mistake structurally impossible — and it is why your audit found *zero* exposed secrets in the
current app: it never used keys at all.

## 4. Data model (ported + extended)

**Ported from your SQLite schema (nearly 1:1):** `questions`, `exam_sessions` →
`test_attempts`/`test_results`, `attempts`, `vocabulary`, `mistakes`, `study_tasks`,
`daily_activity`, `settings` (becomes per-user profile preferences).

**Added for the business (your Prompt 3):** `profiles`, `admin_users`, `plans`,
`subscriptions`, `payments`, `payment_events`, `discount_codes`, `announcements`,
`support_requests`, `audit_logs`, `bookmarks`, `study_progress`.

Fixed design rules (unchanged from Stage 1): RLS on every exposed table; students cannot write
`subscriptions`/`payments`/`admin_users` at all; unique constraint on (provider, gateway
transaction reference) makes double-activation impossible; subscription expiry extends
(`max(current_expiry, today) + months`) — buying early never deletes paid time; every admin
action appends to `audit_logs`.

## 5. Payment architecture (provider-independent, unchanged)

```
student picks plan → Edge Function create-payment → `payments` row (status=pending)
                          → provider adapter (eSewa ePay v2 | Khalti | Fonepay when approved)
student pays at the gateway
     → gateway returns browser to our page AND/OR calls our webhook
     → Edge Function verify-payment: asks the GATEWAY for the real transaction status,
       checks amount = order amount, currency NPR, order id match, status COMPLETE
     → idempotent insert + payment_events log → extend subscription → receipt email
```

Test modes first: eSewa publishes documented test credentials; Khalti issues test keys from the
merchant dashboard (live keys follow a successful test transaction). Real money stays off
until you have run the full test-mode sequence yourself.

## 6. Environments

| Environment | Where | Data | Purpose |
| --- | --- | --- | --- |
| Development | your PC (the app still runs locally with `start.bat`) + my sandbox | fake data only | building |
| Preview | Cloudflare Pages preview URLs per branch | Supabase dev project | checking changes on real URLs before they go live |
| Production | Cloudflare Pages production build from `main` | Supabase production project | students |

## 7. What is explicitly preserved (your rule, honored)

The complete UI: landing page, dashboard, all four practice pages, exam runner, question cards
for all 17 types, recorder with waveform, audio player, results reports, analytics charts,
vocabulary/mistakes/planner, question bank, the violet/navy design system, dark default theme,
framer-motion animations, and the honest "estimate, not official Pearson score" labeling. The
Windows `.bat` scripts stay in the repo untouched (they remain useful for local runs).
