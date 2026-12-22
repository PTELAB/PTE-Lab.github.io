import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

// ---------------------------------------------------------------------------
// PTE LAB local database (SQLite via better-sqlite3)
// Everything stays on your machine. No cloud, no accounts.
// ---------------------------------------------------------------------------

let _db: Database.Database | null = null;

function dbPath(): string {
  if (process.env.PTELAB_DB) return process.env.PTELAB_DB;
  return path.join(process.cwd(), "data", "ptelab.db");
}

export function getDb(): Database.Database {
  if (_db) return _db;
  const p = dbPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  _db = new Database(p);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");
  migrate(_db);
  return _db;
}

function migrate(db: Database.Database) {
  db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS questions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    type        TEXT NOT NULL,
    skill       TEXT NOT NULL,
    difficulty  TEXT NOT NULL DEFAULT 'medium',
    topic       TEXT DEFAULT '',
    title       TEXT DEFAULT '',
    prompt      TEXT DEFAULT '',
    content     TEXT NOT NULL,
    explanation  TEXT DEFAULT '',
    source      TEXT NOT NULL DEFAULT 'seed',
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(type);
  CREATE INDEX IF NOT EXISTS idx_questions_skill ON questions(skill);
  CREATE TABLE IF NOT EXISTS exam_sessions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    mode         TEXT NOT NULL DEFAULT 'custom',
    label        TEXT DEFAULT '',
    config       TEXT DEFAULT '{}',
    question_ids TEXT NOT NULL DEFAULT '[]',
    started_at   TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT,
    status       TEXT NOT NULL DEFAULT 'in_progress',
    overall_score REAL,
    breakdown    TEXT DEFAULT '[]'
  );
  CREATE TABLE IF NOT EXISTS attempts (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id   INTEGER REFERENCES exam_sessions(id) ON DELETE CASCADE,
    question_id  INTEGER NOT NULL,
    type         TEXT NOT NULL,
    skill        TEXT NOT NULL,
    difficulty   TEXT,
    topic        TEXT DEFAULT '',
    answer       TEXT,
    score        REAL NOT NULL DEFAULT 0,
    pte_score    REAL NOT NULL DEFAULT 0,
    dimensions   TEXT DEFAULT '[]',
    strengths    TEXT DEFAULT '[]',
    improvements TEXT DEFAULT '[]',
    scored_by    TEXT DEFAULT 'objective',
    duration_sec INTEGER DEFAULT 0,
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_attempts_session ON attempts(session_id);
  CREATE INDEX IF NOT EXISTS idx_attempts_type ON attempts(type);
  CREATE TABLE IF NOT EXISTS vocabulary (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    term        TEXT NOT NULL,
    definition  TEXT DEFAULT '',
    example     TEXT DEFAULT '',
    tags        TEXT DEFAULT '',
    review_count INTEGER NOT NULL DEFAULT 0,
    last_reviewed TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS mistakes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    question_id INTEGER,
    attempt_id  INTEGER,
    type        TEXT,
    skill       TEXT,
    note        TEXT DEFAULT '',
    resolved    INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS study_tasks (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    title         TEXT NOT NULL,
    skill         TEXT,
    question_type TEXT,
    target_count  INTEGER DEFAULT 5,
    done_count    INTEGER NOT NULL DEFAULT 0,
    due_date      TEXT,
    status        TEXT NOT NULL DEFAULT 'open',
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS daily_activity (
    date  TEXT PRIMARY KEY,
    count INTEGER NOT NULL DEFAULT 0
  );
  `);
}

// ---------------------------------------------------------------------------
// Settings helpers
// ---------------------------------------------------------------------------

export function getSetting(key: string): string | null {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setSetting(key: string, value: string): void {
  getDb().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, value);
}

// ---------------------------------------------------------------------------
// Question helpers
// ---------------------------------------------------------------------------

export interface QuestionRow {
  id: number; type: string; skill: string; difficulty: string; topic: string;
  title: string; prompt: string; content: string; explanation: string;
  source: string; created_at: string;
}

export function questionFromRow(r: QuestionRow): import("./types").Question {
  return {
    id: r.id,
    type: r.type as import("./types").QuestionType,
    skill: r.skill as import("./types").Skill,
    difficulty: (r.difficulty || "medium") as import("./types").Difficulty,
    topic: r.topic || "General",
    title: r.title,
    prompt: r.prompt,
    content: JSON.parse(r.content),
    explanation: r.explanation,
    source: (r.source || "seed") as import("./types").Question["source"],
    created_at: r.created_at,
  };
}

export function countQuestions(): number {
  const row = getDb().prepare("SELECT COUNT(*) AS c FROM questions").get() as { c: number };
  return row.c;
}

export function bumpDailyActivity(): void {
  const today = new Date().toISOString().slice(0, 10);
  getDb().prepare(
    "INSERT INTO daily_activity (date, count) VALUES (?, 1) ON CONFLICT(date) DO UPDATE SET count = count + 1"
  ).run(today);
}
