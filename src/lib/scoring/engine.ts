// ---------------------------------------------------------------------------
// PTE LAB — Objective scoring engine (100% independent of any AI)
// Deterministic, transparent, testable. Same answer => same score, always.
// ---------------------------------------------------------------------------

import type { AnswerPayload, Question, ScoreDimension, ScoreResult } from "../types";

const norm = (s: string) => s.toLowerCase().trim().replace(/\s+/g, " ");
const words = (s: string) => norm(s).split(" ").filter(Boolean);
const stripPunct = (w: string) => w.replace(/[^a-z0-9'-]/gi, "");

export function toPteScore(raw: number): number {
  // map 0..100 raw to PTE-style 10..90 estimate
  return Math.round(10 + Math.max(0, Math.min(100, raw)) / 100 * 80);
}

function result(raw: number, dimensions: ScoreDimension[], strengths: string[], improvements: string[]): ScoreResult {
  return { raw: Math.round(raw), pte: toPteScore(raw), dimensions, strengths, improvements, scoredBy: "objective" };
}

// word-level similarity used by dictation / repeat / read aloud scoring
export function wordMatchScore(target: string, said: string): { score: number; matched: number; total: number } {
  const t = words(target).map(stripPunct).filter(Boolean);
  const s = words(said).map(stripPunct).filter(Boolean);
  if (!t.length) return { score: 0, matched: 0, total: 0 };
  const pool = [...s];
  let matched = 0;
  for (const w of t) {
    const i = pool.indexOf(w);
    if (i >= 0) { matched++; pool.splice(i, 1); }
  }
  return { score: (matched / t.length) * 100, matched, total: t.length };
}

function keywordCoverage(keywords: string[], text: string): { score: number; hits: string[] } {
  if (!keywords.length) return { score: 0, hits: [] };
  const n = norm(text);
  const hits = keywords.filter(k => n.includes(norm(k)));
  return { score: (hits.length / keywords.length) * 100, hits };
}

// ---------------------------------------------------------------------------

export function scoreObjective(q: Question, a: AnswerPayload | null): ScoreResult {
  const c = q.content as any;
  switch (q.type) {
    case "r_mcq_single":
    case "highlight_correct_summary":
    case "select_missing_word": {
      const sel = a && a.kind === "choice" ? a.selected : -1;
      const ok = sel === c.answerIndex;
      return result(ok ? 100 : 0, [{ name: "Correctness", score: ok ? 100 : 0, max: 100, note: ok ? "Correct option selected." : `Correct answer: ${c.options[c.answerIndex]}` }],
        ok ? ["Correct."] : ["Review the question and explanation."],
        ok ? [] : [`The correct option was: "${c.options[c.answerIndex]}"`]);
    }
    case "r_mcq_multiple": {
      const sel = new Set(a && a.kind === "choices" ? a.selected : []);
      const correct = new Set<number>(c.answerIndices);
      let hits = 0, wrong = 0;
      correct.forEach(i => { if (sel.has(i)) hits++; });
      sel.forEach(i => { if (!correct.has(i)) wrong++; });
      const total = correct.size;
      const raw = Math.max(0, ((hits - wrong) / Math.max(1, total)) * 100);
      const ok = hits === total && wrong === 0;
      return result(raw,
        [{ name: "Accuracy", score: Math.round(raw), max: 100, note: `${hits} of ${total} correct options, ${wrong} wrong selection(s).` }],
        ok ? ["All correct options selected."] : [`${hits}/${total} correct options found.`],
        wrong ? [`${wrong} incorrect option(s) reduce the score — in PTE multiple answers, wrong picks cost marks.`] : ["Missed at least one correct option."]);
    }
    case "rw_fill_blanks":
    case "l_fill_blanks": {
      const given = a && a.kind === "blanks" ? a.words : [];
      let okCount = 0;
      const detail: string[] = c.blanks.map((b: { answer: string }, i: number) => {
        const g = norm(String(given[i] ?? ""));
        const ok = g === norm(b.answer);
        if (ok) okCount++;
        return `Blank ${i + 1}: ${ok ? "correct" : `expected "${b.answer}"`}`;
      });
      const raw = (okCount / c.blanks.length) * 100;
      return result(raw, [{ name: "Blanks correct", score: okCount, max: c.blanks.length, note: okCount + "/" + c.blanks.length + " gaps filled correctly." }],
        okCount === c.blanks.length ? ["Perfect — every gap correct."] : [`${okCount}/${c.blanks.length} gaps correct.`],
        detail.filter(d => !d.startsWith("Blank " + (okCount + 1))).slice(0, 3));
    }
    case "r_reorder": {
      const order = a && a.kind === "reorder" ? a.order : [];
      // credit for adjacent pairs (PTE partial credit style)
      const n = c.correctOrder.length;
      if (n < 2) return result(order[0] === c.correctOrder[0] ? 100 : 0, [], [], []);
      let pairs = 0;
      for (let i = 0; i < n - 1; i++) {
        if (order[i] === c.correctOrder[i] && order[i + 1] === c.correctOrder[i + 1]) pairs++;
      }
      const raw = (pairs / (n - 1)) * 100;
      return result(raw, [{ name: "Adjacent pairs", score: pairs, max: n - 1, note: `${pairs}/${n - 1} consecutive pairs in correct order.` }],
        pairs === n - 1 ? ["Perfect order restored."] : [`${pairs}/${n - 1} adjacent pairs correct.`],
        ["Re-order scoring follows PTE partial credit: correct neighbouring boxes earn points."]);
    }
    case "highlight_incorrect_words": {
      const picked = new Set(a && a.kind === "highlight" ? a.indices : []);
      const audio = words(c.audioText).map(stripPunct);
      const trans = words(c.transcript).map(stripPunct);
      const wrongs = new Set<number>();
      audio.forEach((w, i) => { if (trans[i] !== w) wrongs.add(i); });
      let hit = 0, falseAlarm = 0;
      wrongs.forEach(i => { if (picked.has(i)) hit++; });
      picked.forEach(i => { if (!wrongs.has(i)) falseAlarm++; });
      const raw = wrongs.size ? Math.max(0, ((hit - falseAlarm) / wrongs.size) * 100) : (picked.size === 0 ? 100 : 0);
      return result(raw, [{ name: "Detected", score: hit, max: wrongs.size || 1, note: `${hit} of ${wrongs.size} incorrect words found, ${falseAlarm} false click(s).` }],
        [`${hit}/${wrongs.size} incorrect words found.`],
        falseAlarm ? ["False clicks reduce the score — only click words you are sure differ."] : ["Some incorrect words were missed."]);
    }
    case "write_from_dictation": {
      const text = a && a.kind === "dictation" ? a.text : "";
      const { score, matched, total } = wordMatchScore(c.sentence, text);
      return result(score, [{ name: "Words correct", score: matched, max: total, note: `${matched}/${total} words match.` }],
        score === 100 ? ["Perfect sentence."] : [`${matched}/${total} words correct.`],
        ["Dictation is scored word by word; spelling counts."]);
    }
    default:
      return scoreHeuristic(q, a);
  }
}

// ---------------------------------------------------------------------------
// Heuristic (offline) scoring for open responses — transparent rubric
// ---------------------------------------------------------------------------

export function scoreHeuristic(q: Question, a: AnswerPayload | null): ScoreResult {
  const c = q.content as any;
  const dims: ScoreDimension[] = [];
  const strengths: string[] = [];
  const improvements: string[] = [];

  const transcript = a && a.kind === "audio" ? a.transcript : "";
  const text = a && a.kind === "text" ? a.text : "";

  switch (q.type) {
    case "read_aloud": {
      const { score, matched, total } = wordMatchScore(c.text, transcript);
      dims.push({ name: "Content accuracy", score: Math.round(score), max: 100, note: `${matched}/${total} words detected in your speech.` });
      const wc = words(transcript).length;
      const target = words(c.text).length;
      const coverage = Math.min(100, wc / target * 100);
      dims.push({ name: "Completeness", score: Math.round(coverage), max: 100, note: `${wc} of ~${target} words spoken.` });
      const raw = score * 0.7 + coverage * 0.3;
      if (score > 80) strengths.push("Very high word accuracy.");
      else improvements.push("Practice difficult words: read the text slowly twice before recording.");
      return { raw: Math.round(raw), pte: toPteScore(raw), dimensions: dims, strengths, improvements, scoredBy: "heuristic" };
    }
    case "repeat_sentence": {
      const { score, matched, total } = wordMatchScore(c.sentence, transcript);
      dims.push({ name: "Content accuracy", score: matched, max: total, note: `${matched}/${total} words match the sentence.` });
      const wc = words(transcript).length;
      dims.push({ name: "Length", score: Math.min(100, (wc / words(c.sentence).length) * 100), max: 100, note: `${wc} words spoken.` });
      if (matched === total) strengths.push("Perfect repetition.");
      else improvements.push("Listen for the whole sentence first, then speak in one flow — do not translate.");
      return { raw: Math.round(score * 0.85 + Math.min(100, (words(transcript).length / Math.max(1, words(c.sentence).length)) * 100) * 0.15), pte: toPteScore(score * 0.9), dimensions: dims, strengths, improvements, scoredBy: "heuristic" };
    }
    case "describe_image":
    case "re_tell_lecture": {
      const keys = c.keywords || c.talkingPoints || [];
      const { score: kw, hits } = keywordCoverage(keys, transcript);
      dims.push({ name: "Key points", score: Math.round(kw), max: 100, note: hits.length ? `Covered: ${hits.slice(0, 5).join(", ")}.` : "Few key points detected." });
      const wc = words(transcript).length;
      const lenScore = wc === 0 ? 0 : wc < 15 ? 40 : wc <= 60 ? 80 : 100;
      dims.push({ name: "Development", score: lenScore, max: 100, note: `${wc} words — aim for 30–40 seconds of speech (roughly 60–90 words).` });
      const linkers = ["and", "also", "then", "while", "because", "however", "overall", "finally", "whereas", "which"];
      const linkCount = words(transcript).filter(w => linkers.includes(w)).length;
      const structScore = Math.min(100, linkCount * 25);
      dims.push({ name: "Structure", score: structScore, max: 100, note: `${linkCount} linking expression(s) detected.` });
      const raw = kw * 0.45 + lenScore * 0.35 + structScore * 0.2;
      if (wc < 20) improvements.push("Speak for the full 40 seconds — silence is the biggest score killer.");
      if (kw < 50) improvements.push("Mention the main numbers/stages explicitly (highest, lowest, biggest change).");
      if (kw > 60) strengths.push("Good coverage of the main points.");
      return { raw: Math.round(raw), pte: toPteScore(raw), dimensions: dims, strengths, improvements, scoredBy: "heuristic" };
    }
    case "answer_short_question": {
      const given = norm(transcript || (a && a.kind === "text" ? (a as any).text : ""));
      const ok = (c.expected as string[]).some(e => given.includes(norm(e)));
      const raw = ok ? 100 : 0;
      dims.push({ name: "Correctness", score: ok ? 100 : 0, max: 100, note: ok ? "Correct answer detected." : `Expected: ${c.expected[0]}` });
      if (!ok) improvements.push(`Model answer: ${c.expected[0]}.`);
      return { raw, pte: toPteScore(raw), dimensions: dims, strengths, improvements, scoredBy: "heuristic" };
    }
    case "summarize_written_text":
    case "summarize_spoken_text": {
      const wc = words(text).length;
      const [min, max] = q.type === "summarize_written_text" ? [5, 75] : [50, 70];
      const inRange = wc >= min && wc <= max;
      const formScore = inRange ? 100 : wc < min ? 60 : 40;
      dims.push({ name: "Word count", score: formScore, max: 100, note: `${wc} words (target ${min}–${max}).` });
      const sentenceCount = text.split(/[.!?]+/).filter(s => words(s).length > 2).length;
      const oneSentence = q.type === "summarize_written_text" ? (sentenceCount <= 1 ? 100 : 50) : (sentenceCount >= 1 ? 100 : 50);
      dims.push({ name: q.type === "summarize_written_text" ? "Single sentence" : "Complete sentences", score: oneSentence, max: 100, note: `${sentenceCount} sentence(s) written.` });
      const { score: kw, hits } = keywordCoverage(c.keywords || [], text);
      dims.push({ name: "Key ideas", score: Math.round(kw), max: 100, note: hits.length ? `Covered: ${hits.slice(0, 5).join(", ")}.` : "Few key terms detected." });
      const raw = formScore * 0.3 + oneSentence * 0.25 + kw * 0.45;
      if (!inRange) improvements.push(`Adjust length to ${min}–${max} words.`);
      if (kw < 50) improvements.push("Include more of the passage's central ideas and key terms.");
      if (oneSentence < 100 && q.type === "summarize_written_text") improvements.push("SWT must be exactly ONE sentence — use commas, conjunctions and relative clauses.");
      if (inRange && kw >= 60) strengths.push("Good length and idea coverage.");
      return { raw: Math.round(raw), pte: toPteScore(raw), dimensions: dims, strengths, improvements, scoredBy: "heuristic" };
    }
    case "write_essay": {
      const wc = words(text).length;
      const inRange = wc >= 200 && wc <= 300;
      const formScore = wc === 0 ? 0 : wc < 150 ? 40 : !inRange ? 70 : 100;
      dims.push({ name: "Word count", score: formScore, max: 100, note: `${wc} words (target 200–300).` });
      const paras = text.split(/\n\s*\n/).filter(p => words(p).length > 30).length;
      const structScore = Math.min(100, 40 + paras * 20);
      dims.push({ name: "Structure", score: structScore, max: 100, note: `${paras} substantial paragraph(s) detected — intro, body, conclusion expected.` });
      const linkers = ["however", "therefore", "moreover", "for example", "for instance", "in addition", "on the other hand", "as a result", "furthermore", "in conclusion", "firstly", "secondly", "finally"];
      const lc = linkers.filter(l => norm(text).includes(l)).length;
      const linkScore = Math.min(100, lc * 20);
      dims.push({ name: "Cohesion", score: linkScore, max: 100, note: `${lc} linking expression(s) found.` });
      const vocab = new Set(words(text).map(stripPunct));
      const diversity = wc ? Math.min(100, (vocab.size / wc) * 130) : 0;
      dims.push({ name: "Lexical range", score: Math.round(diversity), max: 100, note: `${vocab.size} unique words.` });
      const raw = formScore * 0.3 + structScore * 0.25 + linkScore * 0.2 + diversity * 0.25;
      if (!inRange) improvements.push(wc < 200 ? "Write at least 200 words — short essays lose Form marks." : "Trim to under 300 words.");
      if (paras < 3) improvements.push("Organize into 4 paragraphs: introduction, two bodies, conclusion.");
      if (lc < 3) improvements.push("Use more linking words (however, moreover, as a result).");
      if (inRange && paras >= 3 && lc >= 3) strengths.push("Solid essay structure and length.");
      return { raw: Math.round(raw), pte: toPteScore(raw), dimensions: dims, strengths, improvements, scoredBy: "heuristic" };
    }
    default:
      return { raw: 0, pte: 10, dimensions: [], strengths: [], improvements: ["This question type is scored during the exam flow."], scoredBy: "heuristic" };
  }
}
