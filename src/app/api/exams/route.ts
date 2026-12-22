import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const sessions = (db.prepare(`
    SELECT s.*, COUNT(a.id) AS answered
    FROM exam_sessions s LEFT JOIN attempts a ON a.session_id = s.id
    GROUP BY s.id ORDER BY s.started_at DESC LIMIT 50`).all() as any[])
    .map(s => ({
      id: s.id, mode: s.mode, label: s.label, status: s.status,
      overall_score: s.overall_score, started_at: s.started_at, completed_at: s.completed_at,
      answered: s.answered, questionCount: JSON.parse(s.question_ids || "[]").length,
    }));
  return NextResponse.json({ sessions });
}
