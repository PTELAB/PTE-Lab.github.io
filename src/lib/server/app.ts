import { getDb, getSetting, countQuestions, questionFromRow } from "../db";
import { SEED_QUESTIONS } from "../questions/seed";
import { DEFAULT_SETTINGS, type AppSettings, type Question, type QuestionType, type Skill } from "../types";

export function ensureSeeded(): void {
  if (countQuestions() === 0) {
    const db = getDb();
    const stmt = db.prepare(`INSERT INTO questions (type, skill, difficulty, topic, title, prompt, content, explanation, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'seed')`);
    const tx = db.transaction(() => {
      for (const q of SEED_QUESTIONS) {
        stmt.run(q.type, q.skill, q.difficulty, q.topic, q.title, q.prompt, JSON.stringify(q.content), q.explanation);
      }
    });
    tx();
  }
}

export function loadSettings(): AppSettings {
  const keys = Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[];
  const s: AppSettings = { ...DEFAULT_SETTINGS };
  for (const k of keys) {
    const v = getSetting(k);
    if (v !== null) {
      (s as any)[k] = typeof DEFAULT_SETTINGS[k] === "number" ? Number(v) : (typeof DEFAULT_SETTINGS[k] === "boolean" ? v === "true" : v);
    }
  }
  return s;
}

export function saveSettings(patch: Partial<AppSettings>): AppSettings {
  const db = getDb();
  const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  for (const [k, v] of Object.entries(patch)) {
    if (k in DEFAULT_SETTINGS) stmt.run(k, String(v));
  }
  return loadSettings();
}

// ------------------------------------------------------------------ exam builders

export interface ExamConfig {
  skill?: Skill | "all";
  types?: QuestionType[];
  difficulty?: "easy" | "medium" | "hard" | "all";
  count: number;
  duration?: number; // minutes, 0 = untimed
}

const FULL_BLUEPRINT: { type: QuestionType; count: number }[] = [
  { type: "read_aloud", count: 2 },
  { type: "repeat_sentence", count: 2 },
  { type: "describe_image", count: 1 },
  { type: "re_tell_lecture", count: 1 },
  { type: "answer_short_question", count: 2 },
  { type: "summarize_written_text", count: 1 },
  { type: "write_essay", count: 1 },
  { type: "rw_fill_blanks", count: 1 },
  { type: "r_mcq_single", count: 1 },
  { type: "r_mcq_multiple", count: 1 },
  { type: "r_reorder", count: 1 },
  { type: "summarize_spoken_text", count: 1 },
  { type: "l_fill_blanks", count: 1 },
  { type: "highlight_correct_summary", count: 1 },
  { type: "select_missing_word", count: 1 },
  { type: "highlight_incorrect_words", count: 1 },
  { type: "write_from_dictation", count: 2 },
];

function pickQuestions(where: string, params: (string | number)[], limit: number): Question[] {
  const db = getDb();
  const rows = db.prepare(
    `SELECT * FROM questions ${where} ORDER BY RANDOM() LIMIT ?`
  ).all(...params, limit) as any[];
  return rows.map(questionFromRow);
}

export function selectQuestionsForExam(config: ExamConfig): Question[] {
  ensureSeeded();
  if (config.skill === "all" && (!config.types || config.types.length === 0) && config.count === 0) {
    // full blueprint
    const out: Question[] = [];
    for (const b of FULL_BLUEPRINT) {
      const qs = pickQuestions("WHERE type = ?", [b.type], b.count);
      out.push(...qs.slice(0, b.count));
    }
    return out;
  }
  const conds: string[] = [];
  const params: (string | number)[] = [];
  if (config.skill && config.skill !== "all") { conds.push("skill = ?"); params.push(config.skill); }
  if (config.types && config.types.length) { conds.push(`type IN (${config.types.map(() => "?").join(",")})`); params.push(...config.types); }
  if (config.difficulty && config.difficulty !== "all") { conds.push("difficulty = ?"); params.push(config.difficulty); }
  const where = conds.length ? "WHERE " + conds.join(" AND ") : "";
  return pickQuestions(where, params, Math.min(50, Math.max(1, config.count)));
}
