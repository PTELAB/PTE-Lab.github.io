import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const db = getDb();
  if (body.done !== undefined) {
    // increment done count and complete when target reached
    const row = db.prepare("SELECT * FROM study_tasks WHERE id = ?").get(Number(id)) as any;
    if (row) {
      const done = Math.max(0, Math.min(row.target_count, row.done_count + (body.done ? 1 : -1)));
      db.prepare("UPDATE study_tasks SET done_count = ?, status = ? WHERE id = ?")
        .run(done, done >= row.target_count ? "done" : "open", Number(id));
    }
  }
  if (body.title !== undefined) db.prepare("UPDATE study_tasks SET title = ? WHERE id = ?").run(body.title, Number(id));
  return NextResponse.json(db.prepare("SELECT * FROM study_tasks WHERE id = ?").get(Number(id)));
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  getDb().prepare("DELETE FROM study_tasks WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
