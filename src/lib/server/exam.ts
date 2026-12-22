import { getDb, bumpDailyActivity, questionFromRow, type QuestionRow } from "../db";
import { scoreObjective } from "../scoring/engine";
import { evaluateAnswer } from "../ai/evaluator";
import type { AnswerPayload, AttemptRecord, ExamBreakdown, Question, Skill } from "../types";

export interface SubmitAnswer {
  questionId: number;
  answer: AnswerPayload | null;
  durationSec: number;
}

export interface SubmitOutcome {
  sessionId: number;
  overall: number;
  breakdown: ExamBreakdown[];
  attempts: AttemptRecord[];
  aiUsed: boolean;
}

const SKILLS: Skill[] = ["speaking", "writing", "reading", "listening"];

export async function submitExam(sessionId: number, answers: SubmitAnswer[], aiBaseUrl: string, aiModel: string, aiEnabled: boolean): Promise<SubmitOutcome | null> {
  const db = getDb();
  const session = db.prepare("SELECT * FROM exam_sessions WHERE id = ?").get(sessionId) as any;
  if (!session) return null;
  const ids: number[] = JSON.parse(session.question_ids || "[]");
  if (ids.length === 0) return null;

  const rows = (db.prepare(`SELECT * FROM questions WHERE id IN (${ids.map(() => "?").join(",")})`)
    .all(...ids) as QuestionRow[]);
  const qMap = new Map<number, Question>(rows.map(r => [r.id, questionFromRow(r)]));

  const del = db.prepare("DELETE FROM attempts WHERE session_id = ?");
  del.run(sessionId);

  const ins = db.prepare(`INSERT INTO attempts
    (session_id, question_id, type, skill, difficulty, topic, answer, score, pte_score, dimensions, strengths, improvements, scored_by, duration_sec)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  let aiUsed = false;
  const attempts: AttemptRecord[] = [];
  let totalScore = 0;

  const answerMap = new Map(answers.map(a => [a.questionId, a]));

  for (const qid of ids) {
    const q = qMap.get(qid);
    if (!q) continue;
    const a = answerMap.get(qid);
    const payload = a ? a.answer : null;

    let scored;
    const objective = ["rw_fill_blanks", "r_mcq_single", "r_mcq_multiple", "r_reorder", "l_fill_blanks",
      "highlight_correct_summary", "select_missing_word", "highlight_incorrect_words", "write_from_dictation"];
    if (objective.includes(q.type) || !aiEnabled) {
      scored = scoreObjective(q, payload);
    } else {
      scored = await evaluateAnswer(q, payload, aiBaseUrl, aiModel);
      if (scored.scoredBy === "ai") aiUsed = true;
    }

    const dur = a ? Math.max(0, Math.round(a.durationSec)) : 0;
    const info = ins.run(sessionId, qid, q.type, q.skill, q.difficulty, q.topic,
      JSON.stringify(payload ?? null), scored.raw, scored.pte,
      JSON.stringify(scored.dimensions), JSON.stringify(scored.strengths), JSON.stringify(scored.improvements),
      scored.scoredBy, dur);
    totalScore += scored.raw;

    attempts.push({
      id: Number(info.lastInsertRowid), session_id: sessionId, question_id: qid,
      type: q.type, skill: q.skill, difficulty: q.difficulty, topic: q.topic,
      answer: payload as AnswerPayload, score: scored.raw, pte_score: scored.pte,
      dimensions: scored.dimensions, strengths: scored.strengths, improvements: scored.improvements,
      scored_by: scored.scoredBy, duration_sec: dur,
      created_at: new Date().toISOString(),
    });

    // auto-add to mistake notebook for weak answers
    if (scored.raw < 50) {
      db.prepare("INSERT INTO mistakes (question_id, attempt_id, type, skill, note) VALUES (?, ?, ?, ?, ?)")
        .run(qid, Number(info.lastInsertRowid), q.type, q.skill,
          `${q.title || q.type}: scored ${scored.raw}/100 — ${scored.improvements[0] ?? "review the explanation"}`);
    }
  }

  // per-skill breakdown
  const breakdown: ExamBreakdown[] = SKILLS.map(skill => {
    const sub = attempts.filter(a => a.skill === skill);
    if (!sub.length) return { skill, pte: 0, raw: 0, answered: 0 };
    const raw = sub.reduce((s, a) => s + a.score, 0) / sub.length;
    const pte = sub.reduce((s, a) => s + a.pte_score, 0) / sub.length;
    return { skill, pte: Math.round(pte), raw: Math.round(raw), answered: sub.length };
  });

  const overall = attempts.length ? Math.round(totalScore / attempts.length) : 0;
  const overallPte = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.pte_score, 0) / attempts.length) : 10;

  db.prepare(`UPDATE exam_sessions SET status='completed', completed_at=datetime('now'), overall_score=?, breakdown=? WHERE id=?`)
    .run(overallPte, JSON.stringify(breakdown), sessionId);

  db.prepare(`DELETE FROM attempts WHERE id NOT IN (SELECT id FROM attempts)`); // no-op guard
  for (let i = 0; i < attempts.length; i++) bumpDailyActivity();

  return { sessionId, overall: overallPte, breakdown, attempts, aiUsed };
}

// ---------------------------------------------------------------------------
// Stats for dashboard / analytics — always real data from the DB
// ---------------------------------------------------------------------------

export interface OverviewStats {
  overallPte: number;
  skillPte: { speaking: number; writing: number; reading: number; listening: number };
  totalAttempts: number;
  totalExams: number;
  streakDays: number;
  todayCount: number;
  dailyGoal: number;
  weekly: { date: string; count: number }[];
  recentSessions: { id: number; mode: string; label: string; overall_score: number | null; completed_at: string | null; questionCount: number; status: string }[];
  weakestSkill: Skill | null;
  strongestSkill: Skill | null;
  typeAccuracy: { type: string; avg: number; count: number }[];
}

export function overviewStats(): OverviewStats {
  const db = getDb();
  const attempts = db.prepare("SELECT skill, pte_score, type, score FROM attempts").all() as any[];
  const totalAttempts = attempts.length;

  const skillPte: any = { speaking: 0, writing: 0, reading: 0, listening: 0 };
  const skillCounts: any = { speaking: 0, writing: 0, reading: 0, listening: 0 };
  const typeAgg: Record<string, { sum: number; count: number }> = {};
  for (const a of attempts) {
    skillPte[a.skill] += a.pte_score; skillCounts[a.skill]++;
    if (!typeAgg[a.type]) typeAgg[a.type] = { sum: 0, count: 0 };
    typeAgg[a.type].sum += a.score; typeAgg[a.type].count++;
  }
  for (const s of SKILLS) if (skillCounts[s]) skillPte[s] = Math.round(skillPte[s] / skillCounts[s]);

  const overallPte = totalAttempts ? Math.round(attempts.reduce((s: number, a: any) => s + a.pte_score, 0) / totalAttempts) : 0;

  // streak
  const daily = db.prepare("SELECT date, count FROM daily_activity ORDER BY date DESC LIMIT 60").all() as any[];
  const dailyMap = new Map<string, number>(daily.map(d => [d.date, d.count]));
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    if (dailyMap.has(ds) && dailyMap.get(ds)! > 0) streak++;
    else if (i > 0 || !dailyMap.has(todayStr)) { if (i === 0) continue; break; }
    else break;
  }

  // weekly (last 14 days)
  const weekly: { date: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    weekly.push({ date: ds.slice(5), count: dailyMap.get(ds) ?? 0 });
  }

  const recentSessions = (db.prepare(
    `SELECT s.id, s.mode, s.label, s.overall_score, s.completed_at, s.status, COUNT(a.id) AS questionCount
     FROM exam_sessions s LEFT JOIN attempts a ON a.session_id = s.id
     GROUP BY s.id ORDER BY s.started_at DESC LIMIT 6`).all() as any[]);

  const ranked = SKILLS.filter(s => skillCounts[s] > 0)
    .map(s => ({ skill: s, score: skillPte[s] }))
    .sort((a, b) => a.score - b.score);

  const goalRow = db.prepare("SELECT value FROM settings WHERE key='dailyGoal'").get() as any;

  return {
    overallPte,
    skillPte,
    totalAttempts,
    totalExams: (db.prepare("SELECT COUNT(*) c FROM exam_sessions WHERE status='completed'").get() as any).c,
    streakDays: streak,
    todayCount: dailyMap.get(todayStr) ?? 0,
    dailyGoal: goalRow ? Number(goalRow.value) : 10,
    weekly,
    recentSessions,
    weakestSkill: ranked.length ? ranked[0].skill : null,
    strongestSkill: ranked.length ? ranked[ranked.length - 1].skill : null,
    typeAccuracy: Object.entries(typeAgg).map(([type, v]) => ({ type, avg: Math.round(v.sum / v.count), count: v.count })).sort((a, b) => a.avg - b.avg),
  };
}
