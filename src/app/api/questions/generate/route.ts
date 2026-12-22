import { NextRequest, NextResponse } from "next/server";
import { generateQuestions } from "@/lib/ai/generator";
import { loadSettings, ensureSeeded } from "@/lib/server/app";
import { getDb, questionFromRow, type QuestionRow } from "@/lib/db";
import type { Difficulty, QuestionType } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  ensureSeeded();
  const body = await req.json();
  const s = loadSettings();

  const types: QuestionType[] = Array.isArray(body.types) && body.types.length ? body.types : ["read_aloud"];
  const difficulty: Difficulty = body.difficulty ?? "medium";
  const topic: string = body.topic || "Science";
  const count: number = Math.min(10, Math.max(1, Number(body.count ?? 5)));
  const source: "auto" | "ai" | "offline" = body.source ?? "auto";
  const save: boolean = body.save !== false;

  const t0 = Date.now();
  const { questions, aiUsed, error } = await generateQuestions({
    types, difficulty, topic, count, source,
    baseUrl: s.aiBaseUrl, model: s.aiModel || "llama3.2",
  });

  if (error && questions.length === 0) {
    return NextResponse.json({ error }, { status: 503 });
  }

  let saved: any[] = [];
  if (save) {
    const db = getDb();
    const stmt = db.prepare(`INSERT INTO questions (type, skill, difficulty, topic, title, prompt, content, explanation, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const rows: QuestionRow[] = [];
    for (const q of questions) {
      const info = stmt.run(q.type, q.skill, q.difficulty, q.topic, q.title, q.prompt, JSON.stringify(q.content), q.explanation, q.aiGenerated ? "ai" : "offline");
      rows.push(db.prepare("SELECT * FROM questions WHERE id = ?").get(info.lastInsertRowid) as QuestionRow);
    }
    saved = rows.map(questionFromRow);
  }

  return NextResponse.json({
    questions: saved.length ? saved : questions,
    aiUsed,
    tookMs: Date.now() - t0,
    error: error ?? null,
  });
}
