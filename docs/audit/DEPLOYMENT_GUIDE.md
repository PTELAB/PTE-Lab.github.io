# PTE LAB — DEPLOYMENT GUIDE (GitHub → Cloudflare Pages → your domain)

Written for your actual project (audit-verified: Next.js 15 App Router, static-export path).
Every step is a click or a paste. Stage 2 performs the code-side changes; this guide is the
"what to click" companion.

---

## Part A — Create the private GitHub repository (once)

1. Sign in at `github.com` → **+** (top right) → **New repository**.
2. Repository name: `pte-lab`. Visibility: **Private** ⚠️ (the single most important click).
3. Do **not** tick "Add a README" (you are pushing existing code).
4. **Create repository** — keep the tab open.

## Part B — Push your project (once)

Inside the extracted `pte-lab` folder, in a terminal:

```bash
git init
git add .
git commit -m "PTE LAB — initial import of existing local app"
git branch -M main
git remote add origin https://github.com/<your-username>/pte-lab.git
git push -u origin main
```

Your `.gitignore` is already correct (audit-verified): `node_modules`, `.next`, `data/*.db`,
`.env*` are excluded — nothing secret can slip in.

## Part C — Code changes Stage 2 makes *before* connecting Cloudflare

These are changes I will make for you (nothing is deleted without explanation):

1. `next.config.ts`: add `output: "export"` (static export). Your config is already
   export-friendly (`images.unoptimized: true` is set ✓).
2. `settings/page.tsx`: the audit found exactly **one page** reading the database server-side —
   it moves to client-side data access.
3. Dynamic routes made export-compatible: `/practice/[skill]` gets `generateStaticParams`
   (4 skills); `/results/[id]` switches to a query-parameter pattern (`/results?id=…`).
4. The 15 `src/app/api/` routes are excluded from the static build — their logic migrates to
   Supabase (Stages 3–4) behind the same function names, so the UI code keeps calling the same
   logical operations.
5. `eslint.ignoreDuringBuilds: true` → `false` (audit finding S5) once lint warnings are fixed.

## Part D — Connect Cloudflare Pages (auto-deploy, once)

1. `dash.cloudflare.com` → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** →
   authorize GitHub → pick `pte-lab` → **Begin setup**.
2. Build settings (real values for your project):
   - Framework preset: `Next.js (Static HTML Export)` — or None with the values below
   - Build command: `npm run build`
   - Output directory: `out`
   - Node version: 20 (set via environment variable `NODE_VERSION=20` or `.nvmrc`)
3. Environment variables (public ones from `ENVIRONMENT_VARIABLES.md` §2) go under
   **Settings → Environment variables** — add to *both* Production and Preview.
4. **Save and Deploy** → in about a minute the site is live at
   `https://pte-lab.pages.dev` with HTTPS already on.

From then on: **every push to `main` auto-deploys production; every push to another branch
builds a private preview URL** — that is your dev/preview/production system.

## Part E — Custom domain + HTTPS + redirects

1. Buy the domain — Cloudflare Registrar is the beginner-simplest (Dashboard → Domain
   Registration → Register Domains; at-cost ≈ $10–15/yr for `.com`). A `.com.np` is possible
   via Nepal's `.np` registry (needs citizenship/business documents) — your choice.
2. Pages project → **Custom domains → Set up a custom domain** → add both `yourdomain.com` and
   `www.yourdomain.com`. If the domain is in Cloudflare DNS, records are created for you.
3. SSL/TLS → Overview → **Full (strict)**; enable **Always Use HTTPS**.
4. Canonical domain: pick ONE public name (recommend `www`) and redirect the other — decision
   recorded here, rule added in Stage 7 with the SEO work.

## Part F — 404 and error pages

- Static export: Next.js emits `out/404.html` for a `not-found` page — a branded PTE LAB
  "page not found" screen is created in Stage 2.
- A global error boundary shows a clean "something went wrong" screen (never a raw stack
  trace) and logs the error — added in Stage 2.
- `public/_redirects` carries permanent redirects once the real route list is final.

## Part G — Production hygiene gates (checked at the Stage 2 gate)

- [ ] Production bundle contains **no** test credentials, dev-only buttons or debug panels
      (verified by scanning the built `out/` output).
- [ ] Security headers via `public/_headers`: HSTS, CSP baseline, `X-Content-Type-Options:
      nosniff`, `X-Frame-Options: DENY`.
- [ ] Responsive checks at 375 px / 768 px / 1280 px — your app is already responsive
      (sidebar + mobile drawer, audit-verified); confirmed on the deployed site.
- [ ] Microphone check: `getUserMedia` requires HTTPS — works on `pages.dev` and your domain
      automatically; it will **not** work on plain http (this is why HTTPS-first matters).

## Part H — Update workflow from now on

1. Change code (me, on a branch) → push → you open the **preview URL** → you approve → merge
   to `main` → production rebuilds itself.
2. A bad deploy: Pages → Deployments → **Rollback** — the site is never permanently broken.
3. Visitor analytics come from GA4 (Stage 7) and, later, real database aggregates in the admin
   dashboard — never fake numbers.
