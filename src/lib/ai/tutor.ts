// ---------------------------------------------------------------------------
// PTE LAB — AI personal tutor
// Uses local Ollama when available; otherwise a rule-based coach that reads
// your REAL performance data. Never a canned demo answer.
// ---------------------------------------------------------------------------

import { ollamaChat } from "./ollama";
import { overviewStats } from "../server/exam";
import { QUESTION_META, type Skill } from "../types";

export interface TutorMessage { role: "user" | "assistant"; content: string }

function buildContext(): string {
  const s = overviewStats();
  if (s.totalAttempts === 0) {
    return "The student has not attempted any questions yet. Suggest a first full mock test to establish a baseline.";
  }
  const lines = [
    `Overall estimated PTE score: ${s.overallPte}`,
    `Skill scores — Speaking: ${s.skillPte.speaking}, Writing: ${s.skillPte.writing}, Reading: ${s.skillPte.reading}, Listening: ${s.skillPte.listening}`,
    `Total questions attempted: ${s.totalAttempts}; exams completed: ${s.totalExams}; current streak: ${s.streakDays} days`,
  ];
  if (s.weakestSkill) lines.push(`Weakest skill: ${s.weakestSkill} (${s.skillPte[s.weakestSkill]})`);
  if (s.strongestSkill) lines.push(`Strongest skill: ${s.strongestSkill} (${s.skillPte[s.strongestSkill]})`);
  const weakTypes = s.typeAccuracy.filter(t => t.count >= 1 && t.avg < 55).slice(0, 5);
  if (weakTypes.length) lines.push("Question types needing work: " + weakTypes.map(t => `${QUESTION_META[t.type as keyof typeof QUESTION_META]?.label ?? t.type} (${t.avg}%)`).join(", "));
  return lines.join("\n");
}

function offlineCoachReply(userMsg: string): string {
  const s = overviewStats();
  const m = userMsg.toLowerCase();
  const tips: string[] = [];

  if (s.totalAttempts === 0) {
    return "Welcome to PTE LAB! Here is how I suggest you start:\n\n1. Take a Full Mock Examination first — it builds your baseline profile.\n2. Then visit Performance Analytics to see which skill is weakest.\n3. Use the AI Question Generator for targeted practice on your two weakest question types.\n4. Keep a daily streak — even 15 focused minutes beats one long weekend session.\n\nAsk me anything about strategy, scoring or the exam format. (Tip: connect Ollama in Settings → AI Models to unlock full conversational coaching.)";
  }

  const weak = s.weakestSkill;
  const weakLabel: Record<Skill, string> = {
    speaking: "Speaking — practice Read Aloud and Repeat Sentence daily; record yourself and compare with the transcript in the results view.",
    writing: "Writing — write one Summarize Written Text (ONE sentence, 5–75 words) and one Essay (200–300 words, 4 paragraphs) per day.",
    reading: "Reading — time yourself per question; for Fill in the Blanks, read for grammar and collocation first, then meaning.",
    listening: "Listening — Write from Dictation carries heavy weight; train it with 5 sentences daily and check word-by-word.",
  };

  if (m.includes("plan") || m.includes("schedule") || m.includes("routine")) {
    tips.push(
      "Here is a focused daily plan based on your data:",
      `• 10 min — warm up with your weakest skill (${weak ?? "speaking"})`,
      `• 15 min — 5 questions of your lowest question types: ${s.typeAccuracy.slice(0, 2).map(t => QUESTION_META[t.type as keyof typeof QUESTION_META]?.label ?? t.type).join(", ")}`,
      "• 10 min — review the Mistake Notebook and clear two entries",
      `• 5 min — 3 Write from Dictation items (your overall: ${s.overallPte})`,
      `Keep your ${s.streakDays}-day streak alive!`
    );
    return tips.join("\n");
  }

  if (m.includes("score") || m.includes("progress") || m.includes("how am i")) {
    return `Your current profile:\n\n• Overall estimate: ${s.overallPte}/90\n• Speaking ${s.skillPte.speaking} · Writing ${s.skillPte.writing} · Reading ${s.skillPte.reading} · Listening ${s.skillPte.listening}\n• ${s.totalAttempts} questions attempted across ${s.totalExams} completed exams\n• Streak: ${s.streakDays} days\n\n${weak ? `Priority: ${weakLabel[weak]}` : ""}`;
  }

  if (m.includes("speaking")) return weakLabel.speaking + `\n\nYour speaking estimate is ${s.skillPte.speaking}.`;
  if (m.includes("writing")) return weakLabel.writing + `\n\nYour writing estimate is ${s.skillPte.writing}.`;
  if (m.includes("reading")) return weakLabel.reading + `\n\nYour reading estimate is ${s.skillPte.reading}.`;
  if (m.includes("listening")) return weakLabel.listening + `\n\nYour listening estimate is ${s.skillPte.listening}.`;
  if (m.includes("mock") || m.includes("exam")) return "I recommend one full mock every 3–4 days. In between, do custom practice on your two weakest question types. After every mock, open the Results page and read each item's scoring dimensions — that feedback loop is where scores improve.";

  return `Based on your profile (overall ${s.overallPte}, weakest: ${weak ?? "n/a"}), my advice:\n\n${weak ? weakLabel[weak] : ""}\n\nYou can ask me for: a study plan, speaking/writing/reading/listening strategy, score analysis, or how to use any page of PTE LAB.\n\n(Connect Ollama via Settings → AI Models for free-form conversational coaching — still 100% local and free.)`;
}

export async function tutorReply(messages: TutorMessage[], baseUrl: string, model: string): Promise<{ reply: string; aiUsed: boolean }> {
  const last = messages.filter(m => m.role === "user").pop()?.content ?? "";
  const context = buildContext();

  try {
    const system = [
      "You are PTE LAB's personal AI tutor for PTE Academic preparation. Be specific, encouraging and concise (under 250 words).",
      "Use bullet points for plans. Always tailor advice to the student's real performance data below.",
      "If asked something unrelated to English/PTE study, gently steer back to preparation.",
      "",
      "STUDENT PERFORMANCE DATA (real, from local database):",
      context,
    ].join("\n");
    const reply = await ollamaChat(baseUrl, model, [
      { role: "system", content: system },
      ...messages.slice(-8).map(m => ({ role: m.role, content: m.content })),
    ], 75_000);
    if (reply.trim()) return { reply: reply.trim(), aiUsed: true };
  } catch { /* offline */ }
  return { reply: offlineCoachReply(last), aiUsed: false };
}
