// ---------------------------------------------------------------------------
// PTE LAB — AI question generator (via local Ollama)
// Produces fresh PTE-style questions with strict validation; any invalid item
// falls back to the offline template engine so generation NEVER fails.
// ---------------------------------------------------------------------------

import { ollamaGenerate, extractJson, isOllamaReachable } from "./ollama";
import { offlineGenerate } from "../questions/offline-generator";
import type { Difficulty, QuestionContent, QuestionType, Skill, SeedQuestion } from "../types";

function typeSpec(t: QuestionType): string {
  switch (t) {
    case "read_aloud": return `Return {"type":"read_aloud","text": "..."} where text is an academic paragraph of 55-75 words about the topic, suitable for reading aloud.`;
    case "repeat_sentence": return `Return {"type":"repeat_sentence","sentence":"..."} with ONE academic sentence of 10-16 words.`;
    case "describe_image": return `Return {"type":"describe_image","image":{"kind":"bar|line|pie|process","title":"...","categories":["..."],"series":[{"name":"...","values":[...]}],"slices":[{"label":"...","value":N}],"steps":["..."]},"talkingPoints":["point covering the main trend","point covering the extreme values","a conclusion point"]}. Choose the kind and fill ONLY the fields that kind needs (bar/line: categories+series; pie: slices; process: steps).`;
    case "re_tell_lecture": return `Return {"type":"re_tell_lecture","lectureTitle":"...","lectureText":"a 70-110 word lecture script","keywords":["6","key","terms"]}.`;
    case "answer_short_question": return `Return {"type":"answer_short_question","question":"a general knowledge question with a one-word answer","expected":["answer","alternative"]}.`;
    case "summarize_written_text": return `Return {"type":"summarize_written_text","passage":"a 120-180 word academic passage","keywords":["6","key","terms"]}.`;
    case "write_essay": return `Return {"type":"write_essay","prompt":"an argumentative essay question with clear instructions","topic":"short topic name"}.`;
    case "rw_fill_blanks": return `Return {"type":"rw_fill_blanks","passage":"an 80-130 word passage where exactly 4 gaps are marked as {1} {2} {3} {4}","blanks":[{"answer":"the best word","options":["answer","distractor1","distractor2","distractor3"]}]}. Options must include the correct answer plus 3 plausible same-form distractors, shuffled.`;
    case "r_mcq_single": return `Return {"type":"r_mcq_single","passage":"a 90-150 word passage","question":"a comprehension question","options":["A","B","C","D"],"answerIndex":0}. answerIndex must point to the correct option.`;
    case "r_mcq_multiple": return `Return {"type":"r_mcq_multiple","passage":"a 90-150 word passage","question":"a question where exactly two options are correct","options":["A","B","C","D"],"answerIndices":[0,1]}.`;
    case "r_reorder": return `Return {"type":"r_reorder","sentences":["4 sentences in CORRECT order, first introduces, last concludes"],"correctOrder":[0,1,2,3]}.`;
    case "summarize_spoken_text": return `Return {"type":"summarize_spoken_text","audioText":"a 80-120 word lecture script","keywords":["6","key","terms"]}.`;
    case "l_fill_blanks": return `Return {"type":"l_fill_blanks","audioText":"a 60-90 word lecture script","transcript":"the same script but with exactly 4 content words replaced by markers {1} {2} {3} {4}","blanks":[{"answer":"the missing word"}...]}.`;
    case "highlight_correct_summary": return `Return {"type":"highlight_correct_summary","audioText":"a 60-90 word talk","options":["an accurate 25-35 word summary","a plausible but wrong summary","another wrong summary"],"answerIndex":0}.`;
    case "select_missing_word": return `Return {"type":"select_missing_word","context":"a sentence whose final word is missing (do NOT include it)","options":["the natural final word","a grammatical but wrong word","a wrong word","a wrong word"],"answerIndex":0}.`;
    case "highlight_incorrect_words": return `Return {"type":"highlight_incorrect_words","audioText":"a 45-60 word script (the CORRECT version)","transcript":"the same script but with exactly 3 words changed to different words (keep positions identical)"}.`;
    case "write_from_dictation": return `Return {"type":"write_from_dictation","sentence":"ONE academic sentence of 10-15 words"}.`;
  }
}

function validate(type: QuestionType, content: any): content is QuestionContent {
  if (!content || typeof content !== "object") return false;
  switch (type) {
    case "read_aloud": return typeof content.text === "string" && content.text.split(" ").length >= 25;
    case "repeat_sentence": case "write_from_dictation": return typeof content.sentence === "string" && content.sentence.split(" ").length >= 6;
    case "describe_image": return content.image && typeof content.image.title === "string" && (content.image.series || content.image.slices || content.image.steps);
    case "re_tell_lecture": return typeof content.lectureText === "string" && content.lectureText.split(" ").length >= 40 && Array.isArray(content.keywords);
    case "answer_short_question": return typeof content.question === "string" && Array.isArray(content.expected) && content.expected.length > 0;
    case "summarize_written_text": case "summarize_spoken_text": return typeof (content.passage ?? content.audioText) === "string" && Array.isArray(content.keywords);
    case "write_essay": return typeof content.prompt === "string" && content.prompt.length >= 40;
    case "rw_fill_blanks": return typeof content.passage === "string" && Array.isArray(content.blanks) && content.blanks.length >= 3 && content.blanks.every((b: any) => b.answer && Array.isArray(b.options));
    case "r_mcq_single": case "highlight_correct_summary": case "select_missing_word": return Array.isArray(content.options) && content.options.length >= 3 && typeof content.answerIndex === "number";
    case "r_mcq_multiple": return Array.isArray(content.options) && Array.isArray(content.answerIndices) && content.answerIndices.length >= 1;
    case "r_reorder": return Array.isArray(content.sentences) && content.sentences.length >= 3;
    case "l_fill_blanks": return typeof content.transcript === "string" && Array.isArray(content.blanks) && content.blanks.length >= 2;
    case "highlight_incorrect_words": return typeof content.audioText === "string" && typeof content.transcript === "string";
    default: return false;
  }
}

export interface GenerateRequest {
  types: QuestionType[];
  difficulty: Difficulty;
  topic: string;
  count: number;
  source: "auto" | "ai" | "offline";
  baseUrl: string;
  model: string;
}

export interface GeneratedQuestion extends SeedQuestion {
  aiGenerated: boolean;
}

export async function generateQuestions(req: GenerateRequest): Promise<{ questions: GeneratedQuestion[]; aiUsed: boolean; error?: string }> {
  const { types, difficulty, topic, count, source, baseUrl, model } = req;
  const out: GeneratedQuestion[] = [];
  let aiUsed = false;

  if (source !== "offline") {
    const reachable = await isOllamaReachable(baseUrl);
    if (reachable) {
      for (const type of types) {
        let remaining = Math.max(1, Math.round(count / types.length));
        let attempts = 0;
        while (remaining > 0 && attempts < 3) {
          attempts++;
          try {
            const prompt = [
              `You are an expert PTE Academic question writer. Create ONE original question of type "${type}".`,
              `Topic: ${topic}. Difficulty: ${difficulty}.`,
              typeSpec(type),
              `Respond with ONLY a JSON object for the question content (no markdown, no commentary). All text must be original, academically neutral and factually correct. Avoid copyrighted PTE material.`,
            ].join("\n");
            const raw = await ollamaGenerate(baseUrl, {
              model, prompt, json: true,
              system: "You write original PTE Academic practice questions. You always respond with valid JSON only.",
              timeoutMs: 120_000,
            });
            const content = extractJson(raw);
            // some models wrap in {"type":..., "content": {...}}
            const candidate = (content && (content.type === type || content.type === "describe_image") && (content.passage || content.text || content.sentence || content.options)) ? content : (content.question || content.content || content);
            if (validate(type, candidate)) {
              out.push({
                type,
                skill: (["read_aloud", "repeat_sentence", "describe_image", "re_tell_lecture", "answer_short_question"].includes(type) ? "speaking"
                  : ["summarize_written_text", "write_essay"].includes(type) ? "writing"
                  : ["rw_fill_blanks", "r_mcq_single", "r_mcq_multiple", "r_reorder"].includes(type) ? "reading" : "listening") as GeneratedQuestion["skill"],
                difficulty, topic: topic || "General",
                title: `AI ${type} #${out.length + 1}`,
                prompt: "", content: candidate as QuestionContent,
                explanation: "Generated by your local Ollama model.",
                aiGenerated: true,
              });
              remaining--;
            }
          } catch { /* fall through to offline on next attempt */ }
        }
      }
      if (out.length > 0) {
        aiUsed = true;
        // top up with offline items if the AI produced fewer than requested
        while (out.length < count) {
          const t = types[out.length % types.length];
          out.push({ ...offlineGenerate(t, difficulty, topic || "Science"), aiGenerated: false });
        }
        return { questions: out, aiUsed };
      }
    } else if (source === "ai") {
      return { questions: [], aiUsed: false, error: "Ollama is not reachable. Start it with 'ollama serve' or switch source to Offline engine." };
    }
  }

  // offline path
  while (out.length < count) {
    const t = types[out.length % types.length];
    out.push({ ...offlineGenerate(t, difficulty, topic || "Science"), aiGenerated: false });
  }
  return { questions: out, aiUsed: false };
}
