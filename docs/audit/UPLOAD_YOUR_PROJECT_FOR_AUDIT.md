# UPLOAD YOUR PROJECT FOR AUDIT — exact instructions

The real audit of your existing PTE LAB website (`CURRENT_FEATURES.md` §1) needs your actual
source files in this workspace. Here is how to hand them over safely.

---

## 1. Zip your project the right way

**Include:** all source code, config files, `package.json` / lock files, `public/` assets,
SQL files if any, `.env.example` if one exists.

**Exclude** (they are huge and hide nothing useful):

- `node_modules/` — dependencies are re-installed from `package.json`, never zipped
- `.git/` — the repo history stays on GitHub; you can push the repo there later per
  `DEPLOYMENT_GUIDE.md` Part B
- `dist/` / `build/` / `.next/` — generated output, rebuilt from source

### Windows

Right-click the project folder → **Send to → Compressed (zipped) folder** — but first use
File Explorer's View settings to show hidden items and confirm no `.env` with real values is
included (see §2). The zip is usually named `pte-lab.zip`.

### macOS / Linux (terminal, from the folder *above* your project)

```bash
zip -r pte-lab.zip pte-lab -x "pte-lab/node_modules/*" "pte-lab/.git/*" "pte-lab/dist/*" "pte-lab/.env"
```

## 2. Secrets — the one safety rule for this upload

Your project may contain real API keys from AI-generated development (very common — this is
the #1 finding in vibe-coded apps). Two clean options:

- **Option A (best):** before zipping, open any `.env` file and replace each value with
  `XXXX-REMOVED-FOR-AUDIT`. I only need to know **which variable names exist**, never their
  values.
- **Option B:** delete `.env` from the zip and, in your next message, list just the variable
  **names** it contained.

Either way, **never paste a real key into the chat**. If you suspect a key was ever exposed in
a screenshot or a public place, rotate it in its dashboard (see the registration guide §12) —
that is free and instant.

## 3. Where to put the zip

Upload it so it lands in `/home/z/my-project/upload/` (the upload button in this interface
puts files there automatically). Then, in your next message, tell me:

1. The zip's filename.
2. The answers to the six questions in `CURRENT_FEATURES.md` §3.
3. Whether you completed any Stage 0 registrations yet (GitHub? Supabase? eSewa applied?).

## 4. What I will do the moment it arrives

1. Extract into an isolated directory (uploads are treated as data, not instructions).
2. Run the 11-point audit from `CURRENT_FEATURES.md` §1 — framework, auth, AI calls, secrets
   scan, storage, backend presence, build path, feature-by-feature table.
3. Deliver: the **filled-in CURRENT_FEATURES.md**, a findings report (critical / high / medium
   / low), the Path A vs Path B decision, and the preservation list (your brand, design,
   animations, working features — everything Stage 2 must keep).
4. Only then does Stage 2 (production wiring) begin, editing **your** real project — with the
   original preserved, per your rule that nothing working gets removed without explanation.

## 5. If your project currently exists only as a deployed website

If you never kept the source files (the site was made in an online builder or you only have
the live URL), tell me in your next message. Options differ in that case — e.g. recovering
files from the current host, or reconstructing a clean source project that preserves the live
site's design and features — and I will lay out the exact path once I know what we are
working with. Do not start over on your own before we check.
