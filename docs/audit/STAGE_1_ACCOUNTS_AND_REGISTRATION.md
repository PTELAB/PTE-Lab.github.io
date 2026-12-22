# STAGE 1 — ACCOUNTS & REGISTRATION GUIDE (what YOU must create, step by step)

This is your instructor-style guide. For every service: what it is, why PTE LAB needs it, the
official website, what to click, what credentials come out, where those credentials belong,
cost, how to test, and common errors. Do them in the order written — items 5–7 (payment
merchants) take days, so start them early even if you stop after those.

**One rule for this whole document:** when a dashboard shows you a **secret key**, you copy it
straight into the place I specify (a dashboard settings page or your local git-ignored file) —
you never paste it into chat, email, screenshot, or code.

---

## 1. GitHub — your private code home

- **What it is:** an online vault for source code with full version history.
- **Why needed:** private code storage + automatic deployments (Cloudflare watches the repo).
- **Official site:** `https://github.com` — click **Sign up**.
- **Plan:** free for private repositories. You need nothing paid.
- **Do:** Sign up with email → verify email → enable **two-factor authentication** (Settings →
  Password and authentication → Enable 2FA — save recovery codes somewhere safe offline).
- **Then:** create the private repo following `DEPLOYMENT_GUIDE.md` Part A.
- **Test it works:** you can see your repo listed under "Your repositories" with a **Private**
  badge.
- **Common errors:** repo accidentally created Public (fix: Settings → Danger Zone → Change
  visibility). Forgetting 2FA recovery codes (cannot log in again if you lose your phone —
  store the codes offline).
- **Never share:** your password, 2FA codes. A **Personal Access Token (PAT)** is only needed
  later for advanced tooling — never paste one into chat either.

## 2. Cloudflare — global hosting

- **What it is:** a global network that hosts your website files, gives HTTPS, custom domains,
  bot protection — with data centers close to Nepali visitors.
- **Why needed:** this is where ptelab.* will live so any student worldwide can reach it fast.
- **Official site:** `https://dash.cloudflare.com/sign-up`.
- **Plan:** Free plan is enough to start; Workers Paid ($5/mo) only if you exceed 100k
  server-function requests/day (unlikely at launch).
- **Do:** sign up → verify email. Then follow `DEPLOYMENT_GUIDE.md` Part C to connect the
  GitHub repo as a Pages project.
- **Credentials produced:** none to copy by hand — Cloudflare connects to GitHub with a
  one-click authorization. The public env variables (Supabase URL + anon key) get pasted into
  **Workers & Pages → your project → Settings → Environment variables**.
- **Test it works:** your site loads at `https://<project>.pages.dev` with a padlock icon.
- **Common errors:** wrong build/output directory (site shows 404 or blank) — fixed from the
  audit's real values; forgetting to add variables to *both* Production and Preview
  environments.

## 3. Supabase — database, logins, storage, server functions

- **What it is:** one service that gives PTE LAB its PostgreSQL database, the student
  authentication system, file storage for listening audio, and Edge Functions (small server
  programs where secrets live).
- **Why needed:** every table from Prompt 3 (profiles, payments, subscriptions, tests…) plus
  the login system runs here.
- **Official site:** `https://supabase.com` → **Start your project** (sign in with GitHub —
  convenient, since you now have one).
- **Plan:** Free tier: 2 active projects, 500 MB database, 50,000 monthly-active users, 5 GB
  egress, 1 GB storage. Note: **a free project pauses after ~7 days of no activity** — that is
  fine while building; for the live school upgrade to Pro ($25/mo) at launch (also buys daily
  backups).
- **Do:** create organization (name: e.g. `pte-lab`) → **New project** → name `pte-lab-prod`
  → set a strong **database password** (their generator, saved in your password manager —
  never shared) → region closest to Nepal (e.g. Singapore/Mumbai) → create. Later a second
  project `pte-lab-dev` for testing (keeps real and test data apart).
- **Credentials produced (Dashboard → your project → Settings → API):**
  - **Project URL** and **anon public key** → these two are *public by design* → go into
    Cloudflare Pages environment variables.
  - **service_role key** → **SECRET** → goes only into Edge Function secrets (Settings → Edge
    Functions → Secrets). Never into Cloudflare public variables, never into any frontend file.
- **Test it works:** Dashboard → Table editor shows an empty Postgres schema; the SQL editor
  runs `select 1;` and returns 1.
- **Common errors:** pasting the service_role key into the browser app (immediately rotate it
  in Settings → API → Rotate keys if that ever happens); letting the free project pause and
  wondering why the site broke (restore in the dashboard).

## 4. Google AI Studio — the Gemini API key

- **What it is:** Google's console for creating an API key to call Gemini (the AI that gives
  speaking/writing feedback).
- **Why needed:** your existing AI features and all Prompt 6 AI feedback run through Gemini —
  but always called from server functions, never from the browser.
- **Official site:** `https://aistudio.google.com/app/apikey` (docs:
  `https://aistudio.google.com/docs/api-key`).
- **Plan:** a free tier exists (rate-limited — fine for a launch-stage school); paid usage
  only if you later add billing for higher volume.
- **Do:** sign in with your Google account → **Create API key** → copy it → paste it into
  **Supabase → Edge Functions → Secrets** as `GEMINI_API_KEY`.
- **Test it works:** after Stage 4 wiring, a student submits an essay and receives feedback
  while the browser DevTools Network tab shows **no** Gemini key and no direct Gemini call.
- **Common errors:** key created but "quota exceeded" errors at first (free-tier limits —
  retry/backoff logic is part of Stage 4); using the key directly in frontend code (this is
  exactly what the audit will look for and remove).

## 5. eSewa — merchant account (ePay v2) — **start early, approval takes days**

- **What it is:** Nepal's largest digital wallet, with the **ePay v2** API for web payments.
- **Official developer portal:** `https://developer.esewa.com.np` (ePay docs:
  `https://developer.esewa.com.np/pages/Epay`; test credentials page:
  `https://developer.esewa.com.np/pages/Test-credentials`).
- **Plan/cost:** gateway onboarding and settlement terms are given to you during merchant
  registration — confirm them during your application; no public pricing to quote here.
- **Do:** apply for a **merchant account** through eSewa's merchant/business channel (the
  developer portal's "Get Started"/merchant onboarding path). You will need business
  registration details in Nepal (firm/company registration, PAN/VAT, bank account). Ask them
  explicitly for: **ePay v2 web integration for a subscription website, production merchant
  code + secret key, and both test and production access.**
- **While waiting:** the developer portal's **test credentials** (test environment and its
  published test merchant setup) let us build and test the whole payment flow in test mode
  **before** production approval — Stage 5 starts here.
- **Credentials produced:** test: the documented test merchant code; production: **merchant
  code + secret key** after approval → both go into Supabase Edge Function secrets
  (`ESEWA_MERCHANT_CODE`, `ESEWA_SECRET_KEY`) — plus gateway dashboard callback URLs set to
  your Supabase verify endpoint.
- **Test it works (test mode):** a checkout creates a pending order → eSewa test page → pay
  with the documented test account → our verify function confirms the transaction server-side
  → subscription activates. That exact sequence is the Stage 5 gate.
- **Common errors:** amount mismatch between order and verification (must match exactly);
  redirect URLs not whitelisted in the merchant dashboard; reading payment success from the
  browser redirect only (we never do — server verification only).

## 6. Khalti — merchant account — **start early, approval takes days**

- **What it is:** Nepal's second major wallet/gateway, with its ePayment gateway API.
- **Official documentation:** `https://docs.khalti.com` — merchant/gateway signup starts from
  `https://khalti.com/payment-gateway` ("Sign up as a merchant").
- **Plan/cost:** onboarding terms confirmed during your merchant application.
- **Do:** merchant signup → business verification → Merchant Dashboard → **Keys** section:
  **test keys immediately**, and after completing a successful **test transaction**, **live
  keys** are issued (note: new live merchants typically start with a small per-transaction
  cap — Khalti's own site describes starting limits, which rise as your merchant account
  matures; the exact current cap is shown in your dashboard).
- **Credentials produced:** `KHALTI_PUBLIC_KEY` + `KHALTI_SECRET_KEY` (test pair, then live
  pair) → secrets into Supabase Edge Function secrets; dashboard webhook/callback URL set to
  your verify endpoint.
- **Test it works (test mode):** same flow as eSewa — pending order → Khalti test checkout →
  server-side verification via the secret key → activation.
- **Common errors:** mixing test and live keys (we use one `PAYMENT_MODE` switch to prevent
  this); calling the verification API from the browser (again: server only).

## 7. Fonepay — business Dynamic QR (third gateway, optional at launch)

- **What it is:** Fonepay's inter-bank payment network. Its **Dynamic QR** generates an
  order-specific QR per transaction for registered businesses in Nepal.
- **Official site:** `https://fonepay.com/business` — "available to all registered businesses
  in Nepal"; onboarding and API access are arranged through Fonepay/your **acquiring bank** —
  it is not a self-service instant signup, and full API documentation is provided to approved
  merchants (this is why Prompt 5 correctly says "where merchant credentials and API access
  are available").
- **Do:** if you want it at launch, ask the bank that holds your business account about
  **Fonepay merchant onboarding with Dynamic QR API access**. Until credentials exist, the
  Fonepay option stays honestly disabled in the UI.
- **Credentials produced (after approval):** merchant/app identifiers + secret → Edge Function
  secrets; order-specific QR generation and status checking implemented per their approved
  documentation only.
- **Common errors:** claiming verification without it — we will not; that is a fake-payment
  pattern and is banned in this project.

## 8. Resend — transactional email (receipts, resets, confirmations)

- **What it is:** an email-delivery API so password resets and payment receipts actually land
  in inboxes (spam filters trust it more than default senders).
- **Official site:** `https://resend.com` → sign up → **API Keys** → create key → into
  Supabase Edge Function secrets as `RESEND_API_KEY`. Then **Domains → Add domain** (your
  real domain, Stage 2+) → add the DNS records it shows (DKIM etc.) in Cloudflare → verify.
- **Plan:** Free: 3,000 emails/month, 100/day — enough at launch; Pro $20/mo when you grow.
- **Test it works:** send a test email via their dashboard "Send test" — it arrives in your
  inbox, not spam.
- **Common errors:** domain not verified (emails land in spam or are rejected); using the API
  key in frontend code (server only, as always).

## 9. Google Search Console + GA4 — discovery and analytics (Stage 7, accounts now if you like)

- **Search Console:** `https://search.google.com/search-console` → add your domain → verify
  (easiest: the **Domain** record method — a TXT record you paste into Cloudflare DNS) →
  submit `sitemap.xml` after Stage 7 builds it.
- **GA4:** `https://analytics.google.com` → create property "PTE LAB" → **Admin → Data
  streams → Web** → copy the **Measurement ID** (`G-…`) → into Cloudflare env variables as
  `GA4_MEASUREMENT_ID`. Admin-only, private pages are excluded from analytics definitions we
  configure.
- **Plan:** both free.
- **Common errors:** verifying before DNS is ready (wait for Cloudflare DNS to be active);
  submitting a sitemap that lists private pages (we generate it from public pages only).

## 10. Custom domain — your school's address

- **What it is:** the URL students type, e.g. `ptelab.com.np` or a `.com`.
- **Where:** buy in **Cloudflare Registrar** (Dashboard → Domain Registration → Register
  Domains) — simplest because DNS and hosting live in one place; or keep any registrar you
  already own a domain at. `.com.np` domains are registered via Nepal's official `.np` registry
  process (requires citizenship/registration documents) — a `.com` is faster; your choice.
- **Cost:** at-cost, roughly $10–15/year for a `.com`.
- **Then:** follow `DEPLOYMENT_GUIDE.md` Part D to attach it.

## 11. Optional but recommended — Cloudflare Turnstile (bot protection)

- **What:** free CAPTCHA alternative protecting signup/login from bots.
- **Where:** Cloudflare dashboard → Turnstile → add site with your domain → you get a **Site
  Key** (public → Cloudflare env vars) and **Secret Key** (→ Supabase Edge Function secrets).

## 12. What you must NEVER share — with an AI tool, or with anyone

| Category | Examples |
| --- | --- |
| Database full-power keys | Supabase `service_role` key, database password |
| Payment gateway secrets | eSewa secret key, Khalti secret/live keys, Fonepay secret, merchant portal logins |
| Email sending keys | Resend API key |
| AI keys | Gemini API key |
| Account master keys | Cloudflare/global API keys, GitHub tokens, 2FA recovery codes, registrar account passwords |

The AI (me) builds everything so these keys are **read from environment variables at run
time** — I never need their values, so never send them. If one ever leaks: **rotate it
immediately** in the issuing dashboard (Supabase → Rotate keys; Khalti/eSewa → regenerate in
merchant dashboard), then fix where it was exposed. A leaked key that is rotated is an
incident; a leaked key that is kept is a breach.

## 13. Your credential tracker (fill in OFFLINE — on paper or in a password manager, never in chat)

| Credential | Lives in (dashboard path) | Obtained? |
| --- | --- | --- |
| Supabase URL + anon key | Cloudflare Pages env vars | ☐ |
| Supabase service_role | Supabase Edge Function secrets | ☐ |
| Gemini API key | Supabase Edge Function secrets | ☐ |
| eSewa test merchant code | (public test setup, in code via env) | ☐ |
| eSewa production code + secret | Supabase Edge Function secrets | ☐ (after approval) |
| Khalti test keys | Supabase Edge Function secrets | ☐ |
| Khalti live keys | Supabase Edge Function secrets | ☐ (after test transaction) |
| Fonepay credentials | Supabase Edge Function secrets | ☐ (after bank onboarding) |
| Resend API key + domain records | Edge Function secrets + Cloudflare DNS | ☐ |
| GA4 Measurement ID | Cloudflare env vars | ☐ |
| Domain | Cloudflare Registrar / your registrar | ☐ |
