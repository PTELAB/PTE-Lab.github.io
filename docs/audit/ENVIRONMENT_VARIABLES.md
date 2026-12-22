# PTE LAB — ENVIRONMENT VARIABLES INVENTORY

Every credential PTE LAB will use. **No real values appear in this file, ever.** When a
variable is created, its value goes only into a dashboard (Cloudflare / Supabase) or your
local, git-ignored `.env.local` — never into chat, screenshots, or source files.

> **Current state (audit-verified 2026-12-22):** your existing app uses **zero** credentials —
> no `.env` file exists, no API keys anywhere (it is offline-first by design; the optional
> `PTELAB_DB` path override is the only variable it even recognizes). Everything below is the
> *production* inventory, created stage by stage as the corresponding integration is built.

---

## 1. The three storage places (and why they differ)

| Place | Who can see it | Used for |
| --- | --- | --- |
| **Cloudflare Pages dashboard** → your project → Settings → Environment variables | Cloudflare build system + your deployed site's *public* variables (only those prefixed for public exposure) | Public site URL, GA4 id, Supabase URL + anon key — plus secrets used at build time, if any |
| **Supabase Edge Function secrets** (Dashboard → Edge Functions → Secrets, or `supabase secrets set NAME` with the Supabase CLI) | Server-side functions only | Gemini key, gateway secret keys, service-role key, email key |
| **Local `.env.local`** (git-ignored, lives only on your computer) | You and code running on your machine | Local development copies of the above |

## 2. Public variables — safe to reach the browser (Room 1)

| Variable | What it is | Example shape | Set it in |
| --- | --- | --- | --- |
| `APP_PUBLIC_URL` | Your canonical site URL, e.g. `https://www.ptelab.example` — used for return URLs, canonical tags, sitemap | full https URL | Cloudflare (dev + prod differ) |
| `SUPABASE_URL` | Your project URL from Supabase → Settings → API | `https://xxxx.supabase.co` | Cloudflare (public) — safe by design |
| `SUPABASE_ANON_KEY` | The public "anon" key from the same page. Public on purpose; the database's RLS rules are what protect data | long JWT-ish string | Cloudflare (public) — safe by design |
| `GA4_MEASUREMENT_ID` | Google Analytics 4 id (Stage 7) | `G-XXXXXXXXXX` | Cloudflare (public) |
| `TURNSTILE_SITE_KEY` | Cloudflare Turnstile bot-protection site key (secret twin lives server-side) | short key | Cloudflare (public) |

Prefix convention (fixed by the audit — your project is Next.js): public build-time variables
get `NEXT_PUBLIC_…` prefixes in the repo's `.env.local`; the Supabase URL/anon key can also be
read from a small `src/lib/supabase-config.ts` at build time. Server-only variables (§3) never
get any public prefix — they live in Edge Function secrets, outside the frontend build entirely.

## 3. Server-only variables — must NEVER appear in browser code (Room 2)

| Variable | What it is | Where it comes from | Consequence if leaked |
| --- | --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Full-power database key that bypasses RLS | Supabase → Settings → API | Anyone could read/write **every** student's data. Catastrophic. |
| `GEMINI_API_KEY` | Google AI Studio key for Gemini | `aistudio.google.com/app/apikey` | Strangers run AI on your quota / your card |
| `ESEWA_SECRET_KEY` | eSewa ePay v2 signing secret | eSewa merchant dashboard after approval | Forged payment requests |
| `ESEWA_MERCHANT_CODE` | Your merchant id (test value is published by eSewa docs; real one issued at approval) | eSewa merchant dashboard | Low by itself; pairs with the secret |
| `KHALTI_SECRET_KEY` | Khalti server-side key (test + live variants) | Khalti Merchant Dashboard → Keys | Forged transactions |
| `KHALTI_PUBLIC_KEY` | Khalti browser key | Same place | Low, but we still proxy it server-side for uniformity |
| `FONEPAY_MERCHANT_ID` / `FONEPAY_APP_ID` / `FONEPAY_SECRET` | Fonepay merchant access set | Fonepay/your bank after business onboarding | Forged QR/payment claims |
| `RESEND_API_KEY` | Transactional email sending key | resend.com → API Keys | Spam sent from your domain |
| `TURNSTILE_SECRET_KEY` | Server-side twin of the site key | Cloudflare dashboard | Bypass of bot checks |
| `PAYMENT_MODE` | `test` or `live` switch per environment — so production never points at test gateways and vice versa | we set it | Wrong-environment charges |

**Check that must pass at launch:** open your live site → View Source / DevTools → Network →
search for each §3 name and value pattern. Any hit = critical failure, fix before launch.

## 4. Settings that live in dashboards (not variables, but configuration you own)

| Where | Setting | Why |
| --- | --- | --- |
| Supabase → Auth → URL config | Site URL + redirect URLs (only your domain) | Stops verification/reset links being redirected elsewhere |
| Supabase → Auth → Providers → Email | "Confirm email" ON; custom SMTP (Resend) for receipts | Verified accounts; reliable email |
| Supabase → Auth → Rate limits | Tight limits on signup/login/reset | Brute-force protection |
| Supabase → Database → Backups | Pro plan daily backups, or scheduled manual dumps on Free | Recovery ability |
| Cloudflare → SSL/TLS | "Full (strict)" HTTPS mode; Always Use HTTPS | Encrypted traffic everywhere |
| Cloudflare → DNS | Apex + `www` records pointing to the Pages deployment | Custom domain |
| eSewa / Khalti / Fonepay dashboards | Return/callback URLs pointing **only** to your Supabase function endpoints | Gateway results reach your server, not a spoofable page |

## 5. `.env.example` — the file that ships in the repo (all values empty)

```bash
# ---- PUBLIC (safe in browser) ----
APP_PUBLIC_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
GA4_MEASUREMENT_ID=
TURNSTILE_SITE_KEY=

# ---- SERVER ONLY (never in browser code) ----
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
ESEWA_MERCHANT_CODE=
ESEWA_SECRET_KEY=
KHALTI_PUBLIC_KEY=
KHALTI_SECRET_KEY=
FONEPAY_MERCHANT_ID=
FONEPAY_APP_ID=
FONEPAY_SECRET=
RESEND_API_KEY=
TURNSTILE_SECRET_KEY=
PAYMENT_MODE=test
```

This file (Stage 2) is committed to the repo so any future developer — or AI assistant — sees
**which** variables exist without ever seeing **values**. Your real `.env.local` is
git-ignored and never committed.

## 6. Variable → stage mapping (so nothing is demanded before it exists)

Stage 2: `APP_PUBLIC_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` · Stage 3: service-role key
(into Edge Function secrets), Resend, Turnstile pair · Stage 4: `GEMINI_API_KEY` · Stage 5:
all gateway variables in test mode → live only after approval + passing tests · Stage 7:
`GA4_MEASUREMENT_ID`.
