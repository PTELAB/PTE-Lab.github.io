# PTE LAB — PRODUCTION ROADMAP (recalculated after code audit, 2026-12-22)

The audit changed the plan's *weight*: the examination platform (your Prompt 6) is already
built, so the effort concentrates on **accounts, admin, payments and the cloud migration**.
Each stage lists what happens, what it depends on, and the honest blockers. 🔒 = cannot finish
until its dependency exists — no pretending.

**Owner's parallel track:** Stage 0 registrations run *alongside* all code stages. Start the
payment-gateway applications today — they are the longest lead-time items (days–weeks).

---

## Stage 0 — Accounts and registrations (you — start today)

| # | Action | Time | Feeds into |
| --- | --- | --- | --- |
| 0.1 | GitHub account + **private** repo | 30 min | Stage 1 |
| 0.2 | Cloudflare account | 15 min | Stage 2 |
| 0.3 | Supabase account + projects (`pte-lab-prod`, later `pte-lab-dev`) | 20 min | Stage 3 |
| 0.4 | Google AI Studio → **Gemini API key** | 10 min | Stage 4 |
| 0.5 | **eSewa merchant application (ePay v2)** | days–weeks ⏳ | Stage 5 |
| 0.6 | **Khalti merchant application** | days–weeks ⏳ | Stage 5 |
| 0.7 | Fonepay via your bank (optional 3rd gateway) | weeks ⏳ | Stage 5 |
| 0.8 | Custom domain | 30 min | Stage 2 |
| 0.9 | Resend account | 15 min | Stage 3/5 |

Guide: `STAGE_1_ACCOUNTS_AND_REGISTRATION.md` (all official URLs, what to click, where each
credential goes).

## Stage 1 — Code audit ✅ COMPLETE (2026-12-22)

74 files audited, read-only; results in `AUDIT_FINDINGS.md` + `CURRENT_FEATURES.md`.
Verdicts: framework Next.js 15 + React 19 + TS + Tailwind; storage SQLite (9 tables); AI
Ollama + offline fallback; no auth; no payments; **no secrets exposed**; not deployable to
Cloudflare as-is (3 verified blockers) → target architecture decided (static export +
Supabase + Gemini).

## Stage 2 — Production wiring (repo, deploy pipeline, preservation)

1. Push the existing code to the private repo (nothing deleted — `.bat` scripts stay).
2. Enable Next.js **static export** (`output: "export"`; `images.unoptimized` is already set ✓).
3. Move the **one server-side page** (`settings`) to client-side data access; convert the two
   dynamic routes for export compatibility (`/practice/[skill]` via `generateStaticParams`;
   `/results/[id]` → query-parameter pattern).
4. Remove local-only API routes from the export path (their logic migrates in Stages 3–4 —
   during this stage the app runs on Supabase-backed stubs behind a "coming online" flag where
   needed).
5. Connect repo → Cloudflare Pages: build `npm run build`, output `out/`; dev/preview/
   production environments; custom domain + HTTPS; 404 page; security headers; error boundary
   + production logging.
6. **Gate:** site live on your domain; a test change deploys automatically; no credentials in
   the repo; your design/branding pixel-identical.

## Stage 3 — Supabase database + authentication (your Prompt 3)

1. Port the 9 SQLite tables to Postgres (migrations committed as SQL files) + add the 11
   business tables with RLS policies on every exposed table.
2. Seed the question bank from `seed.ts` (502 lines of original content) via a migration.
3. Enable Supabase Auth: email verification, password reset, session expiry, rate limits;
   Turnstile bot protection on register/login/reset.
4. Replace CRUD API routes with Supabase client calls (RLS-enforced); verify each of your
   Prompt 3 student functions end-to-end.
5. **Gate:** student A cannot read student B's rows; nobody can write `subscriptions`,
   `payments`, `admin_users` from the client; register→verify→login→reset works.

## Stage 4 — Secure AI backend (Gemini) (your Prompt 6's AI requirements)

1. Edge Function proxy for Gemini with the same JSON contracts your `generator.ts` /
   `evaluator.ts` / `tutor.ts` already use — question generation, 55/45 blended evaluation,
   tutor chat all carry over.
2. Per-user/per-day AI usage limits stored in the DB; failures logged; feedback always labeled
   *estimated*, never official Pearson scoring.
3. **Gate:** no AI call works without a session; the Gemini key appears nowhere in deployed
   JavaScript; usage caps enforced.

## Stage 5 — Payments & subscriptions 🔒 blocked on Stage 0.5/0.6 approvals

1. Build the full provider-independent architecture (`PROJECT_ARCHITECTURE.md` §5) against
   **eSewa test credentials and Khalti test keys** — both are available before final approval,
   so building/testing starts while applications are pending.
2. Checkout flow: pending order → gateway → server-side verification → idempotent activation →
   receipt email (Resend) → subscription extension logic. Admin payment console (Prompt 4's
   Payment Management) built here too.
3. **Gate (your own rule):** the full test-mode sequence passes — and **you** re-run it: pay →
   verified server-side → subscription activated → duplicate callback ignored → wrong-amount
   callback rejected. Only then `PAYMENT_MODE=live`.

## Stage 6 — Examination platform expansion

Mostly **already built** (audit §CURRENT_FEATURES): full/section/custom exams, all 17 types,
timers, recording, playback, dashboards, notebooks, planner. Remaining work: bookmarks +
vocabulary-review scheduling against the new schema, downloadable practice reports (PDF),
listening-audio files uploaded to Supabase Storage per question, and mobile-exam polish on
real devices.

## Stage 7 — SEO + Google integration

Public SEO pages (home, per-skill practice, mock tests, resources, pricing, about, contact,
FAQ), meta/canonical/OpenGraph/structured data, sitemap + robots, Search Console verification +
GA4. Private pages get `noindex` **and** real auth protection (the tag is not the lock).

## Stage 8 — Security pass, testing, backups, readiness report

Run `SECURITY_CHECKLIST.md` end-to-end; automated tests for subscription math and payment
verification; backup schedule + **one real restore drill**; final Production Readiness Report
listing passed/failed/risks/missing credentials/integrations not yet production-ready.
Nothing gets the words "production-ready" until actually tested.

---

## Cost snapshot (current Dec 2026 sources; see Stage 1 doc for links)

Cloudflare Pages free at launch · Supabase free → $25/mo Pro at launch (daily backups) ·
Gemini free tier → paid only at volume · Resend free 3,000 emails/mo · domain ≈ $10–15/yr ·
gateway onboarding terms confirmed during application. **Realistic launch total: under
$30/year + gateway terms.**
