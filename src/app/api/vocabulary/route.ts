import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  const db = getDb();
  const rows = q
    ? (db.prepare("SELECT * FROM vocabulary WHERE term LIKE ? OR tags LIKE ? ORDER BY id DESC").all(`%${q}%`, `%${q}%`))
    : (db.prepare("SELECT * FROM vocabulary ORDER BY id DESC").all());
  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.term?.trim()) return NextResponse.json({ error: "term required" }, { status: 400 });
  const db = getDb();
  const info = db.prepare("INSERT INTO vocabulary (term, definition, example, tags) VALUES (?, ?, ?, ?)")
    .run(body.term.trim(), body.definition ?? "", body.example ?? "", body.tags ?? "");
  return NextResponse.json(db.prepare("SELECT * FROM vocabulary WHERE id = ?").get(info.lastInsertRowid), { status: 201 });
}
