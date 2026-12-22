import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const db = getDb();
  if (body.resolved !== undefined) {
    db.prepare("UPDATE mistakes SET resolved = ? WHERE id = ?").run(body.resolved ? 1 : 0, Number(id));
  }
  if (body.note !== undefined) {
    db.prepare("UPDATE mistakes SET note = ? WHERE id = ?").run(body.note, Number(id));
  }
  return NextResponse.json(db.prepare("SELECT * FROM mistakes WHERE id = ?").get(Number(id)));
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  getDb().prepare("DELETE FROM mistakes WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
