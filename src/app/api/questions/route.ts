import { NextRequest, NextResponse } from "next/server";
import { getDb, questionFromRow, type QuestionRow } from "@/lib/db";
import { ensureSeeded } from "@/lib/server/app";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  ensureSeeded();
  const sp = req.nextUrl.searchParams;
  const skill = sp.get("skill");
  const type = sp.get("type");
  const difficulty = sp.get("difficulty");
  const topic = sp.get("topic");
  const q = sp.get("q");
  const limit = Math.min(200, Number(sp.get("limit") ?? 60));
  const offset = Number(sp.get("offset") ?? 0);
  const ids = sp.get("ids");

  const db = getDb();
  let rows: QuestionRow[];
  let total: number;

  if (ids) {
    const idArr = ids.split(",").map(Number).filter(Boolean);
    rows = idArr.length
      ? (db.prepare(`SELECT * FROM questions WHERE id IN (${idArr.map(() => "?").join(",")})`).all(...idArr) as QuestionRow[])
      : [];
    total = rows.length;
  } else {
    const conds: string[] = [];
    const params: (string | number)[] = [];
    if (skill && skill !== "all") { conds.push("skill = ?"); params.push(skill); }
    if (type && type !== "all") { conds.push("type = ?"); params.push(type); }
    if (difficulty && difficulty !== "all") { conds.push("difficulty = ?"); params.push(difficulty); }
    if (topic && topic !== "all") { conds.push("topic = ?"); params.push(topic); }
    if (q) { conds.push("(title LIKE ? OR topic LIKE ? OR content LIKE ?)"); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    const where = conds.length ? "WHERE " + conds.join(" AND ") : "";
    total = (db.prepare(`SELECT COUNT(*) c FROM questions ${where}`).get(...params) as any).c;
    rows = db.prepare(`SELECT * FROM questions ${where} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...params, limit, offset) as QuestionRow[];
  }

  const topics = (db.prepare("SELECT DISTINCT topic FROM questions ORDER BY topic").all() as any[]).map(r => r.topic);
  return NextResponse.json({ questions: rows.map(questionFromRow), total, topics, offset, limit });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = getDb();
  const info = db.prepare(`INSERT INTO questions (type, skill, difficulty, topic, title, prompt, content, explanation, source, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'custom', datetime('now'))`).run(
      body.type, body.skill, body.difficulty ?? "medium", body.topic ?? "General", body.title ?? body.type,
      body.prompt ?? "", JSON.stringify(body.content), body.explanation ?? "");
  const row = db.prepare("SELECT * FROM questions WHERE id = ?").get(info.lastInsertRowid) as QuestionRow;
  return NextResponse.json(questionFromRow(row), { status: 201 });
}
