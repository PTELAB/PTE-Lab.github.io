import { NextRequest, NextResponse } from "next/server";
import { tutorReply, type TutorMessage } from "@/lib/ai/tutor";
import { loadSettings } from "@/lib/server/app";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const messages: TutorMessage[] = (body.messages ?? []).slice(-10);
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }
  const s = loadSettings();
  const out = await tutorReply(messages, s.aiBaseUrl, s.aiModel || "llama3.2");
  return NextResponse.json(out);
}
