import { NextRequest, NextResponse } from "next/server";
import { getDb, questionFromRow, type QuestionRow } from "@/lib/db";
import { ensureSeeded, selectQuestionsForExam, type ExamConfig } from "@/lib/server/app";
import type { Question } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  ensureSeeded();
  const body = await req.json().catch(() => ({}));
  const mode: "full" | "custom" | "practice" = body.mode ?? "custom";

  const config: ExamConfig = {
    skill: body.skill ?? "all",
    types: body.types,
    difficulty: body.difficulty ?? "all",
    count: mode === "full" ? 0 : Math.min(50, Math.max(1, Number(body.count ?? 10))),
    duration: Number(body.duration ?? 0),
  };

  let questions = selectQuestionsForExam(config);
  if (mode === "full") {
    // guarantee blueprint coverage even with a tiny bank
    if (questions.length < 12) questions = selectQuestionsForExam({ skill: "all", count: 25 });
  }
  if (questions.length === 0) {
    return NextResponse.json({ error: "No questions match this configuration. Generate more in the AI Generator first." }, { status: 400 });
  }

  const db = getDb();
  const ids = questions.map(q => q.id);
  const label = body.label || (mode === "full" ? "Full Mock Examination" : mode === "practice" ? "Practice" : "Custom Exam");
  const info = db.prepare(
    `INSERT INTO exam_sessions (mode, label, config, question_ids, status) VALUES (?, ?, ?, ?, 'in_progress')`
  ).run(mode, label, JSON.stringify({ ...config, durationSec: body.durationSec ?? null }), JSON.stringify(ids));

  const rowsById = new Map<number, Question>();
  if (ids.length) {
    (db.prepare(`SELECT * FROM questions WHERE id IN (${ids.map(() => "?").join(",")})`).all(...ids) as QuestionRow[])
      .forEach(r => rowsById.set(r.id, questionFromRow(r)));
  }
  const fresh = ids.map(qid => rowsById.get(qid)).filter(Boolean) as Question[];

  return NextResponse.json({ sessionId: Number(info.lastInsertRowid), questions: fresh, mode, label });
}
