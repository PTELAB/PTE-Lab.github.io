import { NextRequest, NextResponse } from "next/server";
import { getDb, questionFromRow, type QuestionRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  getDb().prepare("DELETE FROM questions WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const db = getDb();
  const sets: string[] = [];
  const vals: (string | number)[] = [];
  for (const k of ["title", "prompt", "explanation", "topic", "difficulty"]) {
    if (body[k] !== undefined) { sets.push(`${k} = ?`); vals.push(body[k]); }
  }
  if (body.content !== undefined) { sets.push("content = ?"); vals.push(JSON.stringify(body.content)); }
  sets.push("updated_at = datetime('now')");
  vals.push(Number(id));
  db.prepare(`UPDATE questions SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
  const row = db.prepare("SELECT * FROM questions WHERE id = ?").get(Number(id)) as QuestionRow;
  return NextResponse.json(questionFromRow(row));
}
