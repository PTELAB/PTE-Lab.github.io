import { NextResponse } from "next/server";
import { getDb, countQuestions } from "@/lib/db";
import { loadSettings, ensureSeeded } from "@/lib/server/app";
import { isOllamaReachable, listOllamaModels } from "@/lib/ai/ollama";
import fs from "fs";

export const dynamic = "force-dynamic";

export async function GET() {
  ensureSeeded();
  const s = loadSettings();
  const db = getDb();
  const attempts = (db.prepare("SELECT COUNT(*) c FROM attempts").get() as any).c;
  const exams = (db.prepare("SELECT COUNT(*) c FROM exam_sessions").get() as any).c;
  const vocab = (db.prepare("SELECT COUNT(*) c FROM vocabulary").get() as any).c;

  const [ollamaUp, models] = await Promise.all([
    isOllamaReachable(s.aiBaseUrl),
    listOllamaModels(s.aiBaseUrl),
  ]);

  const whisperOk = !!(s.whisperBin && s.whisperModel && fs.existsSync(s.whisperBin));
  const piperOk = !!(s.piperBin && s.piperVoice && fs.existsSync(s.piperBin));

  return NextResponse.json({
    ollama: { reachable: ollamaUp, models: models.map(m => m.name), baseUrl: s.aiBaseUrl, model: s.aiModel },
    whisper: { configured: whisperOk, bin: s.whisperBin || null },
    piper: { configured: piperOk, bin: s.piperBin || null },
    db: { questions: countQuestions(), attempts, exams, vocabulary: vocab },
    version: "1.0.0",
  });
}
