import { NextRequest, NextResponse } from "next/server";
import { getDb, questionFromRow, type QuestionRow } from "@/lib/db";
import { submitExam, type SubmitAnswer } from "@/lib/server/exam";
import { loadSettings } from "@/lib/server/app";
import type { AnswerPayload } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const session = db.prepare("SELECT * FROM exam_sessions WHERE id = ?").get(Number(id)) as any;
  if (!session) return NextResponse.json({ error: "not found" }, { status: 404 });
  const ids: number[] = JSON.parse(session.question_ids || "[]");
  const rows = ids.length ? (db.prepare(`SELECT * FROM questions WHERE id IN (${ids.map(() => "?").join(",")})`).all(...ids) as QuestionRow[]) : [];
  const attempts = (db.prepare("SELECT * FROM attempts WHERE session_id = ? ORDER BY id").all(Number(id)) as any[]).map(a => ({
    ...a, answer: JSON.parse(a.answer || "null"), dimensions: JSON.parse(a.dimensions || "[]"),
    strengths: JSON.parse(a.strengths || "[]"), improvements: JSON.parse(a.improvements || "[]"),
  }));
  return NextResponse.json({
    session: { ...session, question_ids: ids, breakdown: JSON.parse(session.breakdown || "[]"), config: JSON.parse(session.config || "{}") },
    questions: rows.map(questionFromRow),
    attempts,
  });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const answers: SubmitAnswer[] = (body.answers ?? []).map((a: any) => ({
    questionId: Number(a.questionId),
    answer: (a.answer ?? null) as AnswerPayload | null,
    durationSec: Number(a.durationSec ?? 0),
  }));
  const s = loadSettings();
  const out = await submitExam(Number(id), answers, s.aiBaseUrl, s.aiModel, s.aiEnabled);
  if (!out) return NextResponse.json({ error: "session not found" }, { status: 404 });
  return NextResponse.json(out);
}
