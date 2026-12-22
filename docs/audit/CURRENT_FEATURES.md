# PTE LAB — CURRENT FEATURES AUDIT (completed 2026-12-22)

**Every row below was verified by reading the actual source code** (file evidence in the
Notes column). Result: **the examination platform is genuinely built — no mock data, no
decorative buttons, no fake analytics were found anywhere.** What is missing is everything
cloud: accounts, payments, admin. Legend: ✅ working (verified) · 🔶 working with a condition ·
🚫 not present (greenfield work).

---

## 1. Examination engine — the core (verified real)

| Feature | Status | Evidence & notes |
| --- | --- | --- |
| All 17 PTE question types, correctly modeled | ✅ | `src/lib/types.ts` — typed content payloads per type, official timing hints, objective/subjective classification |
| Full mock exam (blueprint-accurate, 17 types) | ✅ | `server/app.ts` `FULL_BLUEPRINT` — fixed per-type counts, random selection from bank |
| Custom exam builder (skill/types/difficulty/topic, optional timer) | ✅ | `server/app.ts` `selectQuestionsForExam()` with SQL filtering |
| Per-question recommended timers + total timer with auto-submit | ✅ | `components/exam/exam-runner.tsx` |
| Question navigator palette with answered state | ✅ | `exam-runner.tsx` |
| Answer autosave (sessionStorage keyed by session) | ✅ | `exam-runner.tsx` |
| Server-side scoring on submit | ✅ | `api/exam/[id]/submit/route.ts` → `server/exam.ts` `submitExam()` — transactional attempt storage |
| Deterministic objective scoring w/ PTE partial credit | ✅ | `scoring/engine.ts` — adjacent-pair credit (re-order), wrong-choice penalties (multi-MCQ), false-alarm penalty (highlight-incorrect), word-match (dictation) |
| Transparent rubric scoring for open responses | ✅ | `scoring/engine.ts` `scoreHeuristic()` — word count, keyword coverage, structure, cohesion, lexical diversity; per-dimension notes shown in results |
| 0–100 → 10–90 PTE-scale estimate (labeled "estimate") | ✅ | `toPteScore()` — honest labeling throughout, per your requirement |
| AI evaluation blend (55% AI / 45% rubric) | 🔶 | `ai/evaluator.ts` — requires Ollama running; silently falls back to rubric. **In production the AI engine becomes Gemini via server proxy — same blend design carries over** |
| Detailed results report (score ring, breakdown, strengths, improvements, explanations) | ✅ | `results/[id]/page.tsx` + stored dimensions/strengths/improvements per attempt |
| Automatic mistake capture (scores < 50%) | ✅ | `server/exam.ts` — inserts into `mistakes` with contextual note |
| Original question content | ✅ | 502-line seed bank (`questions/seed.ts`) + template engine (`offline-generator.ts`); README/PROMPTS.md assert originality; AI prompts explicitly forbid copyrighted material |

## 2. Speaking & audio (verified real)

| Feature | Status | Evidence |
| --- | --- | --- |
| Microphone recording (MediaRecorder) | ✅ | `components/exam/recorder.tsx` |
| Live canvas waveform during recording | ✅ | `recorder.tsx` `useMicLevel()` (AnalyserNode) |
| Prep countdown + max-duration timer | ✅ | `recorder.tsx` |
| Audio playback before submitting | ✅ | `recorder.tsx` `playBack()` |
| Recording timer display | ✅ | `recorder.tsx` status pill (`REC 00:12 · 28s left`) |
| Transcription cascade: whisper.cpp → browser Web Speech → manual typing | ✅ | `recorder.tsx` + `api/stt/route.ts` (16 kHz WAV conversion via ffmpeg) — **never blocks: manual fallback always available** |
| Pronunciation/fluency/vocabulary feedback | 🔶 | Rubric dimensions always; AI enrichment when Ollama/Gemini available |
| Listening audio playback with replay limit (3 plays, like the real exam) | ✅ | `components/exam/audio-player.tsx` `maxPlays=3` |
| Natural TTS via Piper → browser SpeechSynthesis fallback | ✅ | `api/tts/route.ts` + `audio-player.tsx` |

## 3. Study platform (verified real)

| Feature | Status | Evidence |
| --- | --- | --- |
| AI question generator (17 types, difficulty, topics, auto/offline engines) | ✅ | `api/questions/generate/route.ts` + `ai/generator.ts` — strict validation, retry, offline top-up, **generation never fails** |
| Offline template question engine (unlimited, no AI needed) | ✅ | `questions/offline-generator.ts` (379 lines) |
| Question bank: browse/search/filter/export/delete | ✅ | `api/questions/route.ts` CRUD + `question-bank/page.tsx` |
| Dashboard from real aggregates only | ✅ | `server/exam.ts` `overviewStats()` — overall/skill PTE, streak (60-day window), 14-day activity, daily goal, recent sessions, weakest/strongest skill |
| Performance analytics (per-type accuracy sorted weakest-first) | ✅ | `overviewStats()` `typeAccuracy` + `analytics/page.tsx` |
| AI tutor reading real stats | 🔶 | `api/tutor/route.ts` + `ai/tutor.ts` — Ollama chat or offline rule-based coach |
| Vocabulary notebook (review counts, tags, search) | ✅ | `api/vocabulary/route.ts` CRUD |
| Mistake notebook (auto-captured, resolve/delete) | ✅ | `api/mistakes/route.ts` |
| Study planner (tasks, targets, due dates, suggested focus) | ✅ | `api/plan/route.ts` |
| Practice streaks + daily goal | ✅ | `daily_activity` table + stats |
| Dark/light theme, responsive sidebar + mobile drawer | ✅ | `theme-provider.tsx`, `app-shell.tsx` |
| Full mock / section practice / custom exams | ✅ | `/exam/full`, `/practice/[skill]`, `/exam/custom` |

## 4. Business layer (the production gap — all 🚫 greenfield)

| Feature | Status | Notes |
| --- | --- | --- |
| Student accounts (register/verify/login/reset) | 🚫 | No auth exists — by design in the local app |
| Multi-user data isolation | 🚫 | One shared SQLite DB; production = Postgres + Row Level Security |
| Subscription packages / checkout / payments | 🚫 | Architecture defined in `PROJECT_ARCHITECTURE.md` §6; Stage 5 |
| Owner admin dashboard | 🚫 | Stage 4 — full module list from your Prompt 4 |
| Receipt/confirmation emails | 🚫 | Stage 3/5 (Resend) |
| SEO pages (pricing/about/contact/FAQ + sitemap) | 🚫 | Landing page exists (`(site)/page.tsx`) with real branding; SEO set is Stage 7 |

## 5. Consequences for the production plan

1. **Nothing needs rebuilding** — the exam platform, scoring, audio and study tools carry over
   intact. Your rule "preserve existing design/branding/UX" is achievable because the UI layer
   (React components, Tailwind design system, framer-motion) is decoupled from where data lives.
2. **The migration is surgical**: the 15 API routes become Supabase-backed (RLS) + Edge
   Functions (AI/payments); the SQLite schema ports to Postgres nearly 1:1; Ollama's role is
   taken by Gemini behind the same JSON contracts; whisper/Piper's roles are already covered by
   the built-in browser fallbacks plus pre-generated audio in Supabase Storage.
3. **Your original Prompt 6 (examination platform) is ~90% complete on day one** — the roadmap
   weight sits in accounts (Stage 3), admin (Stage 4) and payments (Stage 5).
