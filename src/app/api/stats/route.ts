import { NextResponse } from "next/server";
import { overviewStats } from "@/lib/server/exam";
import { ensureSeeded } from "@/lib/server/app";

export const dynamic = "force-dynamic";

export async function GET() {
  ensureSeeded();
  return NextResponse.json(overviewStats());
}
