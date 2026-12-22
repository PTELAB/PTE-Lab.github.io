import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM study_tasks ORDER BY status = 'open' DESC, due_date IS NULL, due_date, id DESC").all();
  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.title?.trim()) return NextResponse.json({ error: "title required" }, { status: 400 });
  const db = getDb();
  const info = db.prepare(
    "INSERT INTO study_tasks (title, skill, question_type, target_count, due_date) VALUES (?, ?, ?, ?, ?)"
  ).run(body.title.trim(), body.skill ?? null, body.question_type ?? null, Number(body.target_count ?? 5), body.due_date ?? null);
  return NextResponse.json(db.prepare("SELECT * FROM study_tasks WHERE id = ?").get(info.lastInsertRowid), { status: 201 });
}
