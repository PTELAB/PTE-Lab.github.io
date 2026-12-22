// ---------------------------------------------------------------------------
// PTE LAB — AI evaluation layer (optional, via local Ollama)
// Subjective answers get a transparent heuristic score first; if Ollama is
// available it adds a rubric-based evaluation. Core scoring NEVER depends on
// the AI being online.
// ---------------------------------------------------------------------------

import { ollamaGenerate, extractJson } from "./ollama";
import { scoreHeuristic } from "../scoring/engine";
import type { AnswerPayload, Question, ScoreResult } from "../types";

export async function evaluateAnswer(q: Question, a: AnswerPayload | null, aiBaseUrl: string, aiModel: string): Promise<ScoreResult> {
  const base = scoreHeuristic(q, a);
  if (!a) return base;

  // Only subjective types benefit from AI review
  const subjective = ["read_aloud", "repeat_sentence", "describe_image", "re_tell_lecture", "answer_short_question",
    "summarize_written_text", "write_essay", "summarize_spoken_text"];
  if (!subjective.includes(q.type)) return base;

  const studentText = a.kind === "audio" ? a.transcript : a.kind === "text" ? a.text : a.kind === "dictation" ? a.text : "";
  if (!studentText.trim()) return base;

  try {
    const prompt = [
      "You are a strict but fair PTE Academic examiner. Score this response according to PTE criteria.",
      `Question type: ${q.type} (${q.prompt})`,
      q.type === "read_aloud" ? `Target text: ${(q.content as any).text}` : "",
      q.type === "repeat_sentence" ? `Target sentence: ${(q.content as any).sentence}` : "",
      (q.content as any).keywords ? `Key points expected: ${((q.content as any).keywords || []).join(", ")}` : "",
      `Student response: "${studentText}"`,
      "",
      `Return ONLY JSON: {"score": <0-100 overall>, "dimensions": [{"name":"...","score":<0-100>,"note":"..."}], "strengths": ["..."], "improvements": ["specific actionable advice"]}`,
    ].filter(Boolean).join("\n");

    const raw = await ollamaGenerate(aiBaseUrl, {
      model: aiModel, prompt, json: true,
      system: "You are an expert PTE examiner. You respond only with valid JSON.",
      timeoutMs: 90_000,
    });
    const j = extractJson(raw);
    if (typeof j.score === "number" && Array.isArray(j.dimensions)) {
      // blend: 55% AI judgment, 45% deterministic heuristic keeps stability
      const blended = Math.round(base.raw * 0.45 + Math.max(0, Math.min(100, j.score)) * 0.55);
      return {
        raw: blended,
        pte: Math.round(10 + blended / 100 * 80),
        dimensions: (j.dimensions as any[]).slice(0, 5).map(d => ({
          name: String(d.name || "Criterion"),
          score: Math.round(Math.max(0, Math.min(100, Number(d.score) || 0))),
          max: 100,
          note: String(d.note || ""),
        })),
        strengths: (Array.isArray(j.strengths) ? j.strengths : []).slice(0, 3).map(String),
        improvements: (Array.isArray(j.improvements) ? j.improvements : []).slice(0, 3).map(String),
        scoredBy: "ai",
      };
    }
  } catch { /* silent — heuristic result stands */ }
  return base;
}
