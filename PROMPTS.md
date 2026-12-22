# PTE LAB — Master Build Prompts

The prompts used to design and build this platform. Reuse them with any capable AI coding assistant to regenerate, extend or fork PTE LAB. They are organized from the whole system down to individual areas.

---

## Prompt 0 — The master prompt (full platform)

```
Build "PTE LAB", a cinematic, free, 100% local PTE Academic preparation web app for personal use.

Hard rules:
- Zero paid services, subscriptions, API keys, credit cards or cloud calls. Everything runs on my machine.
- Core app works fully OFFLINE: exams, scoring, practice, analytics must never depend on an AI service.
- Store all questions, attempts, results and notes in a local SQLite database (better-sqlite3).
- Build with Next.js App Router, TypeScript, Tailwind CSS and shadcn-style components.
- Integrate (as optional, auto-detected local services): Ollama for AI question generation + tutor chat,
  whisper.cpp for speech-to-text, Piper for text-to-speech. When unavailable, fall back to
  browser SpeechRecognition/SpeechSynthesis and a deterministic offline template generator.
- Optimize for 8 GB RAM and integrated graphics: no heavy 3D, fast first paint, lazy loading.
- One-click Windows scripts: setup.bat, start.bat, doctor.bat, install-ai.bat.
- Every button works. Charts read real attempt data. No mock numbers, no decorative buttons.

Design direction:
- Identity: PTE LAB, tagline "Practice Smarter. Score Higher."
- Deep navy primary, electric violet accent, soft-white light mode + premium dark mode (default dark).
- Apple-level UI polish with cinematic but restrained motion: aurora gradient hero, glass cards,
  scroll-triggered reveals, animated charts. Exam screens stay calm and distraction-free.

Pages (18): landing, dashboard, AI generator, speaking/writing/reading/listening practice,
full mock exam, custom exam, results list + detailed report, performance analytics,
AI tutor, question bank, vocabulary notebook, mistake notebook, study planner, settings, AI model management.

Question types (17, PTE Academic format): Read Aloud, Repeat Sentence, Describe Image,
Re-tell Lecture, Answer Short Question, Summarize Written Text, Write Essay,
Fill in the Blanks (Reading & Writing), MCQ Single, MCQ Multiple, Re-order Paragraphs,
Summarize Spoken Text, Listening Fill Blanks, Highlight Correct Summary, Select Missing Word,
Highlight Incorrect Words, Write from Dictation.

Scoring:
- Objective types: deterministic engine with PTE-style partial credit (independent of AI).
- Open responses: transparent rubric (word count, keyword coverage, structure, cohesion, lexical range)
  with per-dimension results; optional AI blend (55% AI / 45% rubric) when Ollama is available.
- Map raw 0-100 to an estimated PTE 10-90 scale, clearly labeled as an estimate.

Exam experience: intro screen with section stats, per-question recommended timers, optional total timer
with auto-submit, question navigator palette, MediaRecorder capture with live canvas waveform,
WaveSurfer playback, limited audio plays, sessionStorage autosave, results with full feedback loop.
```

---

## Prompt 1 — Design system

```
Create a design system for PTE LAB: deep navy primary (hsl 228 56% 16% light / 226 60% 24% dark),
electric violet accent (hsl 258 90% 66%), premium dark default with soft-white light mode.
Use Sora for display type and Inter for body via next/font. Build Tailwind CSS variables, a glass
utility (backdrop-blur surface with inset highlight), gradient text, aurora keyframes, mesh-hero
radial-gradient background, a bg-grid pattern, and card-hover depth transitions. Components needed:
Button (cva variants: default/accent/secondary/outline/ghost/destructive), Card, Badge, Progress + Ring
(SVG gradient progress ring), Input/Textarea/Select, Switch, Tabs (context-based, no Radix), Dialog.
Keep every component keyboard-accessible and add .focus-mode to disable animations during exams.
```

## Prompt 2 — Exam engine

```
Build a reusable exam engine for PTE practice: ExamRunner wraps QuestionCard.
Features: intro screen (skill distribution, instructions), sticky header with question counter,
per-question recommended timer vs total exam timer with auto-submit, a question palette navigator
showing answered state, answer autosave to sessionStorage keyed by session, per-question duration
tracking, framer-motion page transitions, and a submit flow POSTing to /api/exam/[id]/submit
that scores everything server-side and redirects to /results/[id].
QuestionCard must render all 17 PTE types with type-appropriate answer widgets:
click-to-fill blanks with word pool, inline transcript inputs, single/multi MCQ with
wrong-choice penalties, arrow-based re-order, click-to-highlight incorrect words, audio + textarea
for dictation, recorder for speaking, image charts (bar/line/pie/process rendered as inline SVG).
```

## Prompt 3 — Audio stack

```
Build the audio layer with graceful degradation:
1) AudioPlayer: GET /api/tts?text=... — if Piper is configured return audio/wav (spawn piper binary,
   try --output_file, --output-file and short-flag variants; feed text via stdin) and visualize with
   WaveSurfer.js; else fall back to speechSynthesis with a CSS bar waveform. Track plays-left like
   the real exam. Never block the exam if no engine exists.
2) RecorderPanel: MediaRecorder capture with a live canvas waveform from an AnalyserNode,
   prep countdown + max-duration timer + stop; transcription cascade: POST /api/stt (whisper.cpp,
   converting webm to 16kHz WAV via ffmpeg when present) → Web Speech API live transcript →
   manual typing fallback. Always return a usable answer payload.
```

## Prompt 4 — Question generation

```
Build the question generator with two engines behind one API:
1) AI engine: for each requested type, prompt Ollama with a strict JSON spec per question type,
   validate the response shape (e.g. read_aloud needs 25+ word text; blanks need answers+options),
   retry up to 3 times, mark source "ai".
2) Offline engine: template pools (academic sentences, topic fact banks, cloze pools, essay prompts,
   ASQ pairs, image specs) composed deterministically into unlimited fresh questions, marked "offline".
Auto mode prefers AI and silently tops up with offline items. Never fail: generation always returns
the requested count. Save generated items to the question bank with source labels.
```

## Prompt 5 — Scoring engine

```
Implement two scorers in TypeScript:
1) scoreObjective — deterministic per type: exact/partial MCQ (wrong selections subtract), per-blank
   word matching, adjacent-pair partial credit for re-order, word-level F1 for dictation,
   precision/recall with false-alarm penalty for highlight-incorrect.
2) scoreHeuristic — transparent rubric for open responses: word-count compliance, one-sentence rule
   for SWT, keyword coverage, structure signals (paragraphs, linking words), lexical diversity.
Expose toPteScore mapping 0-100 → 10-90. Every result returns dimensions with names, notes,
strengths and specific improvements — shown verbatim in the results report.
Then an AI layer (evaluateAnswer) that asks Ollama to score by PTE criteria and blends
55% AI with 45% heuristic, falling back silently to the heuristic alone.
```

## Prompt 6 — Dashboard & analytics

```
Build the dashboard and analytics pages from REAL database aggregates only (no fake data):
overall PTE estimate ring, four-skill radar, 14-day activity area chart, daily goal progress,
study streak (from daily_activity), recent sessions list, automatic weakest-skill detection with a
"continue practice" deep link, per-question-type accuracy bars sorted ascending. Empty states must
be honest ("take a mock to begin") rather than zeroes.
```

## Prompt 7 — Study tools

```
Build the study tools: vocabulary notebook (term/definition/example/tags, review counter, search,
tag filter), mistake notebook (auto-captured when an attempt scores under 50%, resolve/delete),
study planner (tasks with skill/question-type/target count, +1 completion, due dates, suggested
focus from the weakest skill), and an AI tutor chat page that passes the user's real stats to
Ollama with a system prompt, with a rule-based offline coach fallback that generates plans from
the same stats.
```

## Prompt 8 — Windows experience

```
Create one-click Windows scripts: setup.bat (Node version check, RAM/disk check, npm install,
SQLite smoke test), start.bat (launch next dev + open browser), doctor.bat (checks Node, deps,
RAM, Ollama, whisper, piper and prints [OK]/[i]/[X] verdicts), install-ai.bat (guided optional
setup of Ollama via winget + llama3.2 pull, whisper.cpp binaries + ggml-base.en model from
huggingface, piper-tts via pip + en_US-amy-medium voice). Everything must remain free and local.
```

---

### Using these prompts

- Feed Prompt 0 to a fresh AI coding session to rebuild the whole platform.
- Use Prompts 1–8 individually to regenerate or extend a single subsystem.
- Keep the "Hard rules" block in Prompt 0 — it is what keeps the app free, offline-capable and honest about scores.
