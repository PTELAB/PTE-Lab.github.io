import { NextRequest, NextResponse } from "next/server";
import { loadSettings, saveSettings } from "@/lib/server/app";
import { isOllamaReachable, listOllamaModels } from "@/lib/ai/ollama";
import type { AppSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(loadSettings());
}

export async function PUT(req: NextRequest) {
  const body = (await req.json()) as Partial<AppSettings>;
  const saved = saveSettings(body);
  // include live AI status so the settings page can confirm immediately
  const [reachable, models] = await Promise.all([
    body.aiBaseUrl ? isOllamaReachable(saved.aiBaseUrl) : Promise.resolve(false),
    listOllamaModels(saved.aiBaseUrl),
  ]);
  return NextResponse.json({ settings: saved, aiReachable: reachable, models: models.map(m => m.name) });
}
