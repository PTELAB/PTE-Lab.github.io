import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const skill = req.nextUrl.searchParams.get("skill");
  const db = getDb();
  const rows = skill && skill !== "all"
    ? db.prepare("SELECT * FROM mistakes WHERE resolved = 0 AND skill = ? ORDER BY id DESC").all(skill)
    : db.prepare("SELECT * FROM mistakes WHERE resolved = 0 ORDER BY id DESC").all();
  const resolved = (db.prepare("SELECT COUNT(*) c FROM mistakes WHERE resolved = 1").get() as any).c;
  return NextResponse.json({ items: rows, resolvedCount: resolved });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = getDb();
  const info = db.prepare("INSERT INTO mistakes (question_id, type, skill, note) VALUES (?, ?, ?, ?)")
    .run(body.question_id ?? null, body.type ?? null, body.skill ?? null, body.note ?? "");
  return NextResponse.json(db.prepare("SELECT * FROM mistakes WHERE id = ?").get(info.lastInsertRowid), { status: 201 });
}
