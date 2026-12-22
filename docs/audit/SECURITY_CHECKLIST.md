# PTE LAB — SECURITY CHECKLIST (pre-launch)

Owner-audience: you are the platform owner; this checklist is what "secure" concretely means
for PTE LAB. Items are checked in Stage 8, but built in Stages 2–5. `→` marks who implements.

> **Audit baseline (2026-12-22):** the secret scan found **no exposed credentials** — the app
> is key-less by design; no `.env` ships in the zip; `.gitignore` correctly excludes `.env*`
> and `data/*.db`; `data/` arrived empty. Findings that matter for production: (S1) no
> authentication exists, (S2) one shared database — both Critical-by-design and both solved by
> Stage 3; (S3) AI routes unauthenticated → Stage 4; (S4) no rate limiting → Stage 3/4;
> (S5) `eslint.ignoreDuringBuilds: true` → Stage 2; (S6) Windows `.bat` scripts are local-only
> helpers (harmless in the repo). Full detail: `AUDIT_FINDINGS.md` §5.

---

## 1. Accounts and authentication → Supabase Auth (Stage 3)

- [ ] Email verification **required** before an account can log in.
- [ ] Password reset via emailed links only; links work once and expire.
- [ ] Change-password and profile-update flows behind an authenticated session.
- [ ] Session expiry configured; logout invalidates the session server-side.
- [ ] Rate limits on signup / login / password-reset endpoints (Supabase Auth rate limits +
      Turnstile on the forms) — brute force becomes impractical.
- [ ] Cloudflare Turnstile (free) on register/login/reset — bots out.
- [ ] Auth redirect URLs in Supabase are **only** your domain (stops verification-link abuse).

## 2. Database rules — Row Level Security on every exposed table → Stage 3 SQL

- [ ] RLS enabled on: `profiles`, `plans`, `subscriptions`, `payments`, `payment_events`,
      `tests`, `questions`, `test_attempts`, `test_results`, `bookmarks`, `study_progress`,
      `announcements`, `discount_codes`, `support_requests`, `audit_logs`, `admin_users`.
- [ ] Students read/write **only rows where `user_id = auth.uid()`**.
- [ ] `subscriptions`, `payments`, `payment_events`, `discount_codes`, `audit_logs`,
      `admin_users`: **no INSERT/UPDATE/DELETE grants to the anon/authenticated roles at all** —
      read-only where reading is needed, invisible otherwise. Only the service role (server
      code) writes them.
- [ ] `admin_users` has no client-side insert path; the admin flag is checked **server-side** in
      every Edge Function that performs admin actions (never "if user.isAdmin in the browser").
- [ ] Migrations are versioned SQL files committed to the repo — every schema change is
      documented and reversible.

## 3. Server functions and secrets → Stage 4

- [ ] All Gemini calls, payment verification, subscription activation, admin actions run in
      Edge Functions only.
- [ ] `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, gateway secrets, `RESEND_API_KEY`,
      `TURNSTILE_SECRET_KEY` exist **only** in Edge Function secrets.
- [ ] Every Edge Function validates the caller's session token before acting.
- [ ] Deployed-site scan passes: no §3-secret from `ENVIRONMENT_VARIABLES.md` appears in any
      shipped JS bundle, HTML, or source map (source maps disabled in production).

## 4. Payment security → Stage 5 (the rules that protect your money)

- [ ] Verification is **server-side**: the Edge Function asks the gateway's own status API /
      signature check — the browser redirect is treated as *nothing more than a convenience*.
- [ ] Amount validation: gateway-confirmed amount must equal the `payments` row exactly;
      currency NPR; order id matches.
- [ ] Idempotency: unique constraint on (provider, provider transaction reference); repeated
      webhooks/calls cannot double-activate.
- [ ] Subscription activation is one server-side transaction: verified payment → extend expiry
      (`max(current_expiry, today) + months`) → append `payment_events` → queue receipt email.
- [ ] Failed / cancelled / pending / expired states all handled and displayed honestly.
- [ ] Refunds: gateway-initiated or admin-initiated **via server function with audit log** —
      never a client button.
- [ ] No QR generated from arbitrary account numbers presented as "verified" — Dynamic QR only
      where the gateway provides order-specific codes.
- [ ] Screenshots are never proof of payment — the UI says so.
- [ ] `PAYMENT_MODE=live` only after end-to-end tests in test mode pass **and you have run
      them yourself**.

## 5. Input validation and uploads → Stage 6

- [ ] All user input validated server-side (lengths, types, formats) — not only in the form UI.
- [ ] Audio uploads (if any) go to Supabase Storage with: allowed content types only, max size,
      per-user folder, no public listing, and audio processed/validated server-side.
- [ ] No HTML user input is rendered as raw HTML (XSS) — escaping everywhere.
- [ ] Test/question content created by admins only, via validated admin functions.

## 6. Headers, HTTPS, canonical domain → Stage 2

- [ ] HTTPS enforced with `Full (strict)`; HTTP→HTTPS redirect on.
- [ ] HSTS, CSP baseline, `nosniff`, `X-Frame-Options: DENY` via `_headers`.
- [ ] Single canonical host (www decision recorded in the deployment guide).

## 7. Privacy and data handling

- [ ] Dev/testing uses **fake student data** only — no real person's info in tests.
- [ ] Privacy policy + terms pages exist before launch ( Nepal requirements checked in Stage 8
      — I will research current Nepali requirements then, and we may want a real lawyer's
      review; I do not provide legal advice).
- [ ] Admin dashboards show student data only to authorized admins, every sensitive admin
      action lands in `audit_logs` with who/when/what.

## 8. Backups and recovery → Stage 8

- [ ] Supabase Pro = automatic daily backups (7-day retention). On Free: scheduled `pg_dump`
      to a private location you control — documented command + schedule.
- [ ] **Restore drill actually performed once**: restore a dump into a test project, verify the
      data. A backup that has never been restored is a hope, not a backup.
- [ ] Recovery plan document: what to restore, in what order, who does it, how long it takes.

## 9. Testing gates (Stage 8, automated where possible)

- [ ] Student auth: register → verify → login → reset → change → logout — all pass.
- [ ] Authorization: logged-in student A **cannot** read student B's rows; **cannot** modify
      subscriptions/payments; **cannot** create an admin. (Written as automated tests.)
- [ ] Payment logic tests: correct amount passes · wrong amount fails · duplicate callback
      ignored · expired order rejected · refund path logged · subscription extends rather than
      resets.
- [ ] API surface: every endpoint returns 401/403 without a valid session where required.
- [ ] Mobile responsiveness: real checks at 375/768/1280 px.
- [ ] Accessibility pass: labels, contrast, keyboard navigation on exam pages.

## 10. Common mistakes this project must never make (from your own rules — kept as a wall)

1. Fake payment confirmations or fake QR — never.
2. Subscription activation without gateway verification — never.
3. Secrets in frontend code — never.
4. Client-side-only admin checks — never.
5. Claiming official Pearson scores — never; feedback is labeled *estimated*.
6. Claiming an integration is production-ready before it is tested end-to-end — never.
