# PTE LAB — Practice Smarter. Score Higher.

A cinematic, AI-powered **PTE Academic preparation platform** that runs **100% on your own computer**.

- **Free forever** — no subscription, no premium tier, no credit card, no cloud account
- **Private** — every question and result is stored in a local SQLite file on your disk
- **Works offline** — the core app (exams, scoring, practice, analytics) needs zero internet
- **Your AI, your machine** — optional Ollama / whisper.cpp / Piper integrations, all free

> PTE LAB is an independent personal study tool. It is not affiliated with, endorsed by, or connected to Pearson Education or AlfaPTE. All question content is originally written for this project.

---

## Quick start (Windows)

1. **Install [Node.js LTS](https://nodejs.org)** (one-time, free)
2. Double-click **`setup.bat`** — installs dependencies and checks your hardware
3. Double-click **`start.bat`** — the app opens at `http://localhost:3000`

Recommended browser: **Chrome or Edge** (best built-in speech support).

Your data lives in `data/ptelab.db` — back it up by copying that one file anywhere.

## What's inside

| Page | What it does |
|---|---|
| **Dashboard** | Overall PTE estimate, four skill scores, radar, streak, daily goal, weak-point plan — all real data |
| **AI Generator** | Unlimited new PTE-style questions (local AI or offline template engine), regenerated and saved per item |
| **Practice (×4)** | Speaking, Writing, Reading, Listening sessions with pick-your-own question types, difficulty and topics |
| **Full Mock Exam** | Blueprint-accurate simulation: 17 question types, 120-minute timer, auto-submit |
| **Custom Exam** | Build an exam from any skill/types/difficulty/topic with an optional timer |
| **Results** | Per-exam report: score ring, skill breakdown, per-question scoring dimensions, strengths, next steps, explanations |
| **Analytics** | Skill bands, momentum chart, per-question-type accuracy sorted weakest-first |
| **AI Tutor** | A coach that reads your real score history and builds plans (Ollama chat, or an offline rule-based coach) |
| **Question Bank** | Browse, search, filter, export and delete every stored question |
| **Vocabulary / Mistakes / Planner** | Word notebook, auto-captured weak answers, and daily study tasks |

## All 17 question types

- **Speaking**: Read Aloud · Repeat Sentence · Describe Image · Re-tell Lecture · Answer Short Question
- **Writing**: Summarize Written Text · Write Essay
- **Reading**: Fill in the Blanks (R&W) · MCQ Single · MCQ Multiple · Re-order Paragraphs
- **Listening**: Summarize Spoken Text · Fill in the Blanks · Highlight Correct Summary · Select Missing Word · Highlight Incorrect Words · Write from Dictation

## Scoring — transparent and AI-independent

- **Objective types** (MCQ, blanks, dictation, re-order, highlight) are scored by a **deterministic engine** — same answer, same score, every time, with PTE-style partial credit.
- **Open responses** (speaking, essays, summaries) get a **transparent rubric score** first: word-count compliance, keyword coverage, structure, linking language. Each result shows the exact criteria and how you scored.
- If **Ollama** is running, open answers are additionally reviewed by your local model and blended (55% AI / 45% rubric) for richer feedback. The app never *requires* the AI.
- The 10–90 PTE-scale numbers are study estimates, not official scores.

## Optional free AI upgrades

Run **`install-ai.bat`** for guided setup, or manually:

### 1. Ollama — AI questions + tutor chat
```
winget install Ollama.Ollama
ollama pull llama3.2
```
Then in **Settings → AI Models** press *Test connection*. On 8 GB RAM, `llama3.2` (3B) or `qwen2.5:3b` are the sweet spot.

### 2. whisper.cpp — better speech-to-text
Download the Windows binaries from [whisper.cpp releases](https://github.com/ggml-org/whisper.cpp/releases) (`whisper-bin-x64.zip`), extract to `tools\whisper\`, and the model `ggml-base.en.bin` from [huggingface.co/ggerganov/whisper.cpp](https://huggingface.co/ggerganov/whisper.cpp). Set both paths in **Settings → Audio**. Also install ffmpeg (`winget install Gyan.FFmpeg`).
Without it, speaking answers use the browser's built-in speech recognition.

### 3. Piper — natural offline voices
```
python -m pip install piper-tts
```
Then download one English voice (e.g. `en_US-amy-medium.onnx` + `.onnx.json`) from [huggingface.co/rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices) and set the paths in **Settings → Audio**.
Without it, listening audio uses your browser voices.

## Hardware requirements

| | Minimum | Comfortable |
|---|---|---|
| RAM | 4 GB (close other apps) | 8 GB (as tested — runs the full app + small AI models) |
| Disk | ~700 MB (app + dependencies) | +2.5 GB with Ollama model, Whisper and Piper |
| OS | Windows 10/11 (also runs on macOS/Linux) | |
| GPU | None required — integrated graphics are fine | |

## Troubleshooting

- **`npm install` fails** → check internet, then run `npm rebuild better-sqlite3`
- **Microphone does nothing** → click the address-bar lock icon and allow the microphone; use Chrome/Edge
- **Ollama not detected** → run `ollama serve` in a terminal, check the URL in Settings
- **Listening audio is silent** → browser voices need system audio; Windows Settings → Time & Language → Speech → install English voice
- **Reset everything** → delete `data\ptelab.db` and restart

## Tech stack & licenses

- **Next.js 15** (App Router) + **Tailwind CSS** + hand-rolled **shadcn-style** components (cva + tailwind-merge)
- **better-sqlite3** (local storage) · **WaveSurfer.js** (waveforms) · **framer-motion** (motion) · **recharts** (charts)
- Optional local integrations: **Ollama**, **whisper.cpp** (MIT), **Piper** (GPL — used as a separate binary, never linked)
- All question content is original. No proprietary Pearson or AlfaPTE material is used, cloned or distributed.

## Scripts

| File | Purpose |
|---|---|
| `setup.bat` | One-click install + hardware check |
| `start.bat` | One-click launch + open browser |
| `doctor.bat` | Full system check |
| `install-ai.bat` | Optional Ollama / whisper.cpp / Piper setup |

For maximum speed you can also run a production build: `npm run build` then `npm start`.
