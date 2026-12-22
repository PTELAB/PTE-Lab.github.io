import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const db = getDb();
  const sets: string[] = [];
  const vals: any[] = [];
  for (const k of ["term", "definition", "example", "tags"]) {
    if (body[k] !== undefined) { sets.push(`${k} = ?`); vals.push(body[k]); }
  }
  if (body.reviewed) { sets.push("review_count = review_count + 1, last_reviewed = datetime('now')"); }
  vals.push(Number(id));
  db.prepare(`UPDATE vocabulary SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
  return NextResponse.json(db.prepare("SELECT * FROM vocabulary WHERE id = ?").get(Number(id)));
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  getDb().prepare("DELETE FROM vocabulary WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
