// ---------------------------------------------------------------------------
// PTE LAB — Core domain types
// ---------------------------------------------------------------------------

export type Skill = "speaking" | "writing" | "reading" | "listening";
export type Difficulty = "easy" | "medium" | "hard";

export const SKILLS: Skill[] = ["speaking", "writing", "reading", "listening"];

export type QuestionType =
  // Speaking
  | "read_aloud"
  | "repeat_sentence"
  | "describe_image"
  | "re_tell_lecture"
  | "answer_short_question"
  // Writing
  | "summarize_written_text"
  | "write_essay"
  // Reading
  | "rw_fill_blanks"
  | "r_mcq_single"
  | "r_mcq_multiple"
  | "r_reorder"
  // Listening
  | "summarize_spoken_text"
  | "l_fill_blanks"
  | "highlight_correct_summary"
  | "select_missing_word"
  | "highlight_incorrect_words"
  | "write_from_dictation";

export interface QuestionMeta {
  code: QuestionType;
  label: string;
  skill: Skill;
  timing: string; // official timing hint
  scored: "objective" | "subjective";
  description: string;
}

export const QUESTION_META: Record<QuestionType, QuestionMeta> = {
  read_aloud: { code: "read_aloud", label: "Read Aloud", skill: "speaking", timing: "30–40 sec", scored: "subjective", description: "Read the text aloud with clear pronunciation and natural pace." },
  repeat_sentence: { code: "repeat_sentence", label: "Repeat Sentence", skill: "speaking", timing: "15 sec", scored: "subjective", description: "Listen to a sentence and repeat it exactly." },
  describe_image: { code: "describe_image", label: "Describe Image", skill: "speaking", timing: "40 sec", scored: "subjective", description: "Describe the key features of an image in 40 seconds." },
  re_tell_lecture: { code: "re_tell_lecture", label: "Re-tell Lecture", skill: "speaking", timing: "90 sec", scored: "subjective", description: "Listen to a lecture, then retell the main points." },
  answer_short_question: { code: "answer_short_question", label: "Answer Short Question", skill: "speaking", timing: "10 sec", scored: "subjective", description: "Give a brief one-word or short-phrase answer." },
  summarize_written_text: { code: "summarize_written_text", label: "Summarize Written Text", skill: "writing", timing: "10 min", scored: "subjective", description: "Summarize a passage in one sentence of 5–75 words." },
  write_essay: { code: "write_essay", label: "Write Essay", skill: "writing", timing: "20 min", scored: "subjective", description: "Write a 200–300 word argumentative essay." },
  rw_fill_blanks: { code: "rw_fill_blanks", label: "Fill in the Blanks (R&W)", skill: "reading", timing: "~2 min", scored: "objective", description: "Drag words from a list into the gaps in the passage." },
  r_mcq_single: { code: "r_mcq_single", label: "Multiple Choice (Single)", skill: "reading", timing: "~2 min", scored: "objective", description: "Read the passage and choose one answer." },
  r_mcq_multiple: { code: "r_mcq_multiple", label: "Multiple Choice (Multiple)", skill: "reading", timing: "~2.5 min", scored: "objective", description: "Select all answers that apply. Wrong choices lose marks." },
  r_reorder: { code: "r_reorder", label: "Re-order Paragraphs", skill: "reading", timing: "~2.5 min", scored: "objective", description: "Restore the original order of the shuffled text boxes." },
  summarize_spoken_text: { code: "summarize_spoken_text", label: "Summarize Spoken Text", skill: "listening", timing: "10 min", scored: "subjective", description: "Listen to a recording and summarize it in 50–70 words." },
  l_fill_blanks: { code: "l_fill_blanks", label: "Fill in the Blanks", skill: "listening", timing: "~2 min", scored: "objective", description: "Listen and type the missing words in the transcript." },
  highlight_correct_summary: { code: "highlight_correct_summary", label: "Highlight Correct Summary", skill: "listening", timing: "~2 min", scored: "objective", description: "Choose the summary that best matches the recording." },
  select_missing_word: { code: "select_missing_word", label: "Select Missing Word", skill: "listening", timing: "~30 sec", scored: "objective", description: "The last word is replaced by a beep — pick the right one." },
  highlight_incorrect_words: { code: "highlight_incorrect_words", label: "Highlight Incorrect Words", skill: "listening", timing: "~2 min", scored: "objective", description: "Click the words in the transcript that differ from the audio." },
  write_from_dictation: { code: "write_from_dictation", label: "Write from Dictation", skill: "listening", timing: "~40 sec", scored: "objective", description: "Listen to a sentence and type it exactly." },
};

export const TYPES_BY_SKILL: Record<Skill, QuestionType[]> = {
  speaking: ["read_aloud", "repeat_sentence", "describe_image", "re_tell_lecture", "answer_short_question"],
  writing: ["summarize_written_text", "write_essay"],
  reading: ["rw_fill_blanks", "r_mcq_single", "r_mcq_multiple", "r_reorder"],
  listening: ["summarize_spoken_text", "l_fill_blanks", "highlight_correct_summary", "select_missing_word", "highlight_incorrect_words", "write_from_dictation"],
};

// ---------------------------------------------------------------------------
// Question content payloads (per type)
// ---------------------------------------------------------------------------

export interface ImageSpec {
  kind: "bar" | "line" | "pie" | "process";
  title: string;
  // bar/line
  categories?: string[];
  series?: { name: string; values: number[] }[];
  // pie
  slices?: { label: string; value: number }[];
  // process
  steps?: string[];
  caption?: string;
}

export type QuestionContent =
  | { type: "read_aloud"; text: string }
  | { type: "repeat_sentence"; sentence: string }
  | { type: "describe_image"; image: ImageSpec; talkingPoints: string[] }
  | { type: "re_tell_lecture"; lectureTitle: string; lectureText: string; keywords: string[] }
  | { type: "answer_short_question"; question: string; expected: string[] }
  | { type: "summarize_written_text"; passage: string; keywords: string[] }
  | { type: "write_essay"; prompt: string; topic: string }
  | { type: "rw_fill_blanks"; passage: string; blanks: { answer: string; options: string[] }[] } // passage uses {1} {2} markers
  | { type: "r_mcq_single"; passage: string; question: string; options: string[]; answerIndex: number }
  | { type: "r_mcq_multiple"; passage: string; question: string; options: string[]; answerIndices: number[] }
  | { type: "r_reorder"; sentences: string[]; correctOrder: number[] } // sentences[i] original box i, correctOrder = display solution
  | { type: "summarize_spoken_text"; audioText: string; keywords: string[] }
  | { type: "l_fill_blanks"; audioText: string; transcript: string; blanks: { answer: string }[] } // transcript uses {1} markers
  | { type: "highlight_correct_summary"; audioText: string; options: string[]; answerIndex: number }
  | { type: "select_missing_word"; context: string; options: string[]; answerIndex: number } // context = full sentence w/o last word
  | { type: "highlight_incorrect_words"; audioText: string; transcript: string } // transcript has same length words, some replaced
  | { type: "write_from_dictation"; sentence: string };

export interface Question {
  id: number;
  type: QuestionType;
  skill: Skill;
  difficulty: Difficulty;
  topic: string;
  title: string;
  prompt: string;
  content: QuestionContent;
  explanation: string;
  source: "seed" | "offline" | "ai" | "custom";
  created_at: string;
}

// Student answer payloads
export type AnswerPayload =
  | { kind: "audio"; transcript: string; seconds: number; words: number }
  | { kind: "text"; text: string }
  | { kind: "choice"; selected: number }
  | { kind: "choices"; selected: number[] }
  | { kind: "blanks"; words: (string | null)[] }
  | { kind: "reorder"; order: number[] }
  | { kind: "dictation"; text: string }
  | { kind: "highlight"; indices: number[] };

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

export interface ScoreDimension { name: string; score: number; max: number; note: string }
export interface ScoreResult {
  raw: number; // 0..100
  pte: number; // 10..90 estimate
  dimensions: ScoreDimension[];
  strengths: string[];
  improvements: string[];
  scoredBy: "objective" | "heuristic" | "ai";
}

export interface AttemptRecord {
  id: number;
  session_id: number | null;
  question_id: number;
  type: QuestionType;
  skill: Skill;
  difficulty: Difficulty;
  topic: string;
  answer: AnswerPayload;
  score: number;
  pte_score: number;
  dimensions: ScoreDimension[];
  strengths: string[];
  improvements: string[];
  scored_by: string;
  duration_sec: number;
  created_at: string;
}

export interface ExamBreakdown { skill: Skill; pte: number; raw: number; answered: number }

export interface ExamSession {
  id: number;
  mode: "full" | "custom" | "practice";
  label: string;
  config: Record<string, unknown>;
  question_ids: number[];
  started_at: string;
  completed_at: string | null;
  status: "in_progress" | "completed" | "abandoned";
  overall_score: number | null;
  breakdown: ExamBreakdown[];
}

export interface ExamResultDetail {
  session: ExamSession;
  attempts: AttemptRecord[];
  questions: Question[];
}

// Settings
export interface AppSettings {
  studentName: string;
  dailyGoal: number;
  theme: "dark" | "light";
  aiBaseUrl: string;
  aiModel: string;
  aiEnabled: boolean;
  whisperBin: string;
  whisperModel: string;
  piperBin: string;
  piperVoice: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  studentName: "Learner",
  dailyGoal: 10,
  theme: "dark",
  aiBaseUrl: "http://localhost:11434",
  aiModel: "llama3.2",
  aiEnabled: true,
  whisperBin: "",
  whisperModel: "",
  piperBin: "",
  piperVoice: "",
};

export interface SeedQuestion {
  type: QuestionType;
  skill: Skill;
  difficulty: Difficulty;
  topic: string;
  title: string;
  prompt: string;
  content: QuestionContent;
  explanation: string;
}

export const TOPICS = [
  "Science", "Environment", "Education", "Technology", "Health",
  "Business", "History", "Society", "Arts", "Travel",
] as const;
