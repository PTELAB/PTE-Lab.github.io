// ---------------------------------------------------------------------------
// PTE LAB — Offline question generator
// Composes unlimited NEW PTE-style questions locally, with no AI service at
// all. Works as the fallback engine whenever Ollama is not running.
// Every item is assembled from original word pools — no copyrighted banks.
// ---------------------------------------------------------------------------

import type { Difficulty, QuestionContent, QuestionType, Skill, SeedQuestion } from "../types";

const SENTENCES = [
  "The university will announce the scholarship winners on Friday morning.",
  "Biologists have catalogued more than three hundred species in the valley.",
  "The council approved a new footbridge across the northern canal.",
  "Economists expect inflation to ease gradually over the coming year.",
  "The gallery's winter exhibition features works by young local painters.",
  "Engineers tested the bridge under loads far heavier than normal traffic.",
  "The archive contains letters written by merchants four centuries ago.",
  "Farmers in the region have adopted drip irrigation to save water.",
  "The committee meets every second Tuesday to review funding requests.",
  "Astronomers confirmed the existence of a moon orbiting the distant planet.",
  "The hospital introduced quieter night shifts to help patients sleep.",
  "Volunteers planted two thousand trees along the river last weekend.",
  "The survey found that most commuters would pay more for faster trains.",
  "Students who preview the reading list perform better in tutorials.",
  "The bakery begins selling fresh bread long before the shops open.",
  "Researchers tracked the seals using harmless electronic tags.",
  "The new library wing doubles the space available for group study.",
  "City planners hope the tram line will cut traffic on the ring road.",
  "The lecture covered methods of preserving food without refrigeration.",
  "Careful editing is the stage that most improves a piece of writing.",
  "The startup's application translates speech into text almost instantly.",
  "Museums now loan small exhibits to schools in rural districts.",
  "The recipe requires the dough to rest overnight in a cool place.",
  "Nurses recorded the temperatures of every patient twice a day.",
  "The festival attracts visitors from more than forty countries.",
  "Good maps allowed early sailors to return safely along the coast.",
  "The orchestra rehearses in the town hall on weekday evenings.",
  "Lecturers recommend recording questions rather than every word.",
  "The greenhouse keeps seedlings warm through the late frost.",
  "Careful measurements revealed that the tower leans two degrees.",
  "The clinic offers free eye tests to children under ten.",
  "Publishers now release many textbooks in digital form first.",
  "The mountain railway carries skiers up in under twenty minutes.",
  "Scientists estimate the glacier has retreated by a kilometre.",
  "The mayor opened the market with a short speech and a ribbon.",
  "Winds from the desert can raise temperatures within a single hour.",
];

const TOPIC_FACTS: Record<string, { points: string[]; keywords: string[] }[]> = {
  Environment: [
    { points: ["covers about seventy percent of the Earth's surface", "absorbs roughly a quarter of our carbon emissions", "plastic waste has now reached every ocean basin", "protected marine zones help fish stocks recover"], keywords: ["oceans", "carbon", "plastic", "protected zones"] },
    { points: ["a single mature tree can cool a street by several degrees", "urban forests reduce flooding by absorbing rainwater", "cities are planting shaded corridors against heatwaves", "maintenance budgets decide whether saplings survive"], keywords: ["trees", "cooling", "floods", "maintenance"] },
    { points: ["wind and solar now generate the cheapest new electricity in many regions", "batteries smooth the gap between windy and calm days", "grid upgrades carry power from remote farms to cities", "some communities negotiate shared ownership of turbines"], keywords: ["renewables", "batteries", "grid", "communities"] },
  ],
  Technology: [
    { points: ["local models now run on ordinary laptops without internet", "speech recognition transcribes lectures in real time", "translation quality improved dramatically in a decade", "privacy improves when personal data never leaves the device"], keywords: ["local models", "speech recognition", "translation", "privacy"] },
    { points: ["the first smartphones replaced cameras, maps and radios", "apps quietly shifted attention into short fragments", "designers now add timers to respect concentration", "digital wellbeing features spread across platforms"], keywords: ["smartphones", "attention", "timers", "wellbeing"] },
  ],
  Education: [
    { points: ["spacing practice across weeks beats a single long session", "retrieval — testing yourself — strengthens memory most", "sleep after study consolidates what was learned", "teaching the material exposes the gaps that remain"], keywords: ["spacing", "retrieval", "sleep", "teaching"] },
    { points: ["large lectures became small discussion groups", "attendance rose when recordings stayed available", "tutors spend more time answering questions directly", "the library doubled its bookable study rooms"], keywords: ["lectures", "recordings", "tutors", "library"] },
  ],
  Health: [
    { points: ["moderate walking reduced heart disease in long-term studies", "sleep regularity matters as much as sleep length", "social contact protects mental health in old age", "small habit changes survive better than strict regimes"], keywords: ["walking", "sleep", "social contact", "habits"] },
    { points: ["vaccines train the immune system before infection arrives", "herd immunity shields those who cannot be vaccinated", "records must be kept to follow outbreaks quickly", "mistrust falls when clinics explain side effects openly"], keywords: ["vaccines", "herd immunity", "records", "communication"] },
  ],
  Business: [
    { points: ["subscription pricing turned one-off sales into steady income", "customers cancel quickly when quality slips", "service recovery costs less than losing a client", "investors reward predictability more than spikes"], keywords: ["subscriptions", "cancellation", "recovery", "predictability"] },
    { points: ["remote hiring widened the talent pool overnight", "office costs fell while collaboration tools grew", "onboarding new staff became the central challenge", "hybrid schedules emerged as the compromise"], keywords: ["remote hiring", "costs", "onboarding", "hybrid"] },
  ],
  Science: [
    { points: ["deep sleep replays the day and moves memories to long-term storage", "the hippocampus handles new memories while the cortex keeps old ones", "naps of twenty minutes measurably aid recall", "lost sleep is not fully repaid at weekends"], keywords: ["sleep", "hippocampus", "cortex", "naps"] },
    { points: ["bees tell the hive about flowers with a waggle dance", "the dance angle points the direction of the sun", "its duration signals the distance to travel", "a colony can weigh a field before committing foragers"], keywords: ["bees", "waggle dance", "direction", "distance"] },
  ],
  History: [
    { points: ["movable type made books affordable within a generation", "literacy rates climbed as printing spread between cities", "censors struggled once presses multiplied", "the exchange of ideas quickened politics"], keywords: ["printing", "literacy", "censorship", "ideas"] },
    { points: ["refrigeration let meat travel between continents", "diets diversified as fresh food reached cities", "farming regions specialized in a single crop", "the canal and rail networks grew to carry the trade"], keywords: ["refrigeration", "diets", "specialization", "transport"] },
  ],
  Society: [
    { points: ["libraries became warm rooms open to everyone", "internet access there narrowed the digital divide", "children's reading hours rose with story sessions", "funding decides whether such services survive"], keywords: ["libraries", "access", "children", "funding"] },
    { points: ["public transport shapes how a city breathes", "reliable lines raise the value of nearby homes", "affordable fares connect workers to distant jobs", "cities that invested early face fewer traffic jams"], keywords: ["transport", "value", "fares", "traffic"] },
  ],
  Arts: [
    { points: ["photography freed painters from copying appearances", "impressionists chased light instead of outlines", "cubism showed a scene from several angles at once", "the camera ultimately joined the museum it once threatened"], keywords: ["photography", "impressionism", "cubism", "museum"] },
  ],
  Travel: [
    { points: ["high-speed rail wins most trips under eight hundred kilometres", "stations sit in city centres while airports sit far out", "energy per passenger is far lower than flying", "construction costs take decades to repay"], keywords: ["rail", "stations", "energy", "costs"] },
  ],
};

const CLOZE_POOL: { sentence: string; answer: string; distractors: string[] }[] = [
  { sentence: "The museum {1} its new wing after a decade of planning.", answer: "opened", distractors: ["opened", "ordered", "outlined", "owned"] },
  { sentence: "Careful notes {1} the lecture into memorable points.", answer: "condense", distractors: ["condense", "confuse", "connect", "contain"] },
  { sentence: "The bridge was {1} to carry twice the original traffic.", answer: "designed", distractors: ["designed", "damaged", "delayed", "delivered"] },
  { sentence: "Researchers {1} the results across three independent trials.", answer: "verified", distractors: ["verified", "varied", "viewed", "visited"] },
  { sentence: "Winds {1} the fog away by early afternoon.", answer: "swept", distractors: ["swept", "seeped", "sipped", "sorted"] },
  { sentence: "The treaty {1} trade barriers between the two ports.", answer: "reduced", distractors: ["reduced", "repaired", "recalled", "recorded"] },
  { sentence: "Doctors advised {1} walks instead of occasional sprints.", answer: "regular", distractors: ["regular", "rugged", "urgent", "rigid"] },
  { sentence: "The archive {1} letters from the sixteenth century.", answer: "preserves", distractors: ["preserves", "pretends", "prepares", "prevents"] },
  { sentence: "A quiet room {1} concentration far better than a busy café.", answer: "supports", distractors: ["supports", "surrounds", "suggests", "supplies"] },
  { sentence: "The council voted to {1} the footpath for cyclists.", answer: "widen", distractors: ["widen", "wound", "warn", "wander"] },
  { sentence: "Students who sleep well {1} lectures more accurately.", answer: "recall", distractors: ["recall", "recover", "record", "reduce"] },
  { sentence: "The chart shows a {1} rise in ticket sales.", answer: "steady", distractors: ["steady", "stormy", "sticky", "steep"] },
];

const ESSAY_PROMPTS: { prompt: string; topic: string; difficulty: Difficulty }[] = [
  { prompt: "Some people believe that university education should be free for everyone, while others think students should pay part of the cost. Discuss both views and give your own opinion.", topic: "funding education", difficulty: "medium" },
  { prompt: "Many cities are replacing car lanes with bicycle lanes. Do the benefits of this change outweigh the disadvantages for drivers? Give reasons for your answer.", topic: "urban cycling", difficulty: "medium" },
  { prompt: "Some employers now value practical experience over academic qualifications. To what extent do you agree that experience matters more than a degree?", topic: "experience versus degrees", difficulty: "hard" },
  { prompt: "Should governments spend more on public libraries or on sports facilities? Discuss both options and justify which you think deserves priority.", topic: "public spending", difficulty: "medium" },
  { prompt: "Technology allows many people to work from anywhere. Do you think remote work benefits or harms society in the long run? Argue your position.", topic: "remote work", difficulty: "easy" },
  { prompt: "Some say that learning a second language should be compulsory in all schools. Do you agree? Support your view with reasons and examples.", topic: "language learning", difficulty: "easy" },
];

const IMAGE_BANK: QuestionContent[] = [
  { type: "describe_image", image: { kind: "bar", title: "Bookshop Sales by Quarter (thousand dollars)", categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Sales", values: [18, 14, 21, 30] }] }, talkingPoints: ["dip in Q2", "strong winter quarter", "holiday gift season"] },
  { type: "describe_image", image: { kind: "line", title: "Metro Passengers per Day (thousands)", categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], series: [{ name: "Passengers", values: [320, 310, 315, 300, 350, 220, 180] }] }, talkingPoints: ["weekday plateau", "Friday peak", "weekend drop"] },
  { type: "describe_image", image: { kind: "pie", title: "Household Energy Use", slices: [{ label: "Heating", value: 38 }, { label: "Appliances", value: 27 }, { label: "Water", value: 16 }, { label: "Lighting", value: 10 }, { label: "Other", value: 9 }] }, talkingPoints: ["heating dominates", "appliances second", "lighting smallest"] },
  { type: "describe_image", image: { kind: "process", title: "Publishing a Research Paper", steps: ["Draft", "Peer review", "Revisions", "Publication"] }, talkingPoints: ["cycle length", "reviewers' role", "revision stage"] },
  { type: "describe_image", image: { kind: "bar", title: "Campus Volunteers by Faculty", categories: ["Arts", "Science", "Law", "Medicine"], series: [{ name: "Students", values: [140, 210, 95, 170] }] }, talkingPoints: ["science leads", "law lowest", "overall engagement"] },
];

const ASQ_BANK: { q: string; a: string[]; topic: string }[] = [
  { q: "What do we call the study of stars and planets?", a: ["astronomy"], topic: "Science" },
  { q: "What word means the money a government collects from citizens?", a: ["tax", "taxes", "taxation"], topic: "Society" },
  { q: "What is the job of someone who designs buildings?", a: ["architect"], topic: "Arts" },
  { q: "What do we call the period when a company is starting out?", a: ["startup phase", "startup", "launch"], topic: "Business" },
  { q: "What is the name of the document listing a book's chapters?", a: ["contents page", "table of contents", "contents"], topic: "Education" },
  { q: "What do we call rain that contains harmful chemicals?", a: ["acid rain"], topic: "Environment" },
  { q: "What word describes a journey by sea?", a: ["voyage", "cruise", "sailing"], topic: "Travel" },
  { q: "What is the equipment used to look at distant objects?", a: ["telescope"], topic: "Science" },
  { q: "What do we call a person who studies the past?", a: ["historian"], topic: "History" },
  { q: "What word means to look after someone's health?", a: ["nurse", "care"], topic: "Health" },
  { q: "What is the place where aircraft are kept?", a: ["hangar"], topic: "Travel" },
  { q: "What do we call words with similar meanings?", a: ["synonyms"], topic: "Education" },
];

const SWT_FACT_KEYS = ["benefits", "costs", "evidence", "conclusion", "example", "contrast", "solution", "trend", "cause", "effect"];

// ------------------------------------------------------------------ helpers

let _seed = Date.now();
function rnd(): number {
  _seed = (_seed * 1103515245 + 12345) % 2147483648;
  return _seed / 2147483648;
}
function pick<T>(arr: T[]): T { return arr[Math.floor(rnd() * arr.length)]; }
function pickMany<T>(arr: T[], n: number): T[] {
  const copy = [...arr]; const out: T[] = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rnd() * copy.length), 1)[0]);
  return out;
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function titleCase(s: string): string { return s.charAt(0).toUpperCase() + s.slice(1); }

// ------------------------------------------------------------------ builders

function buildSentenceQuestion(type: "repeat_sentence" | "write_from_dictation", difficulty: Difficulty, topic: string): QuestionContent {
  const s = pick(SENTENCES);
  if (type === "repeat_sentence") return { type, sentence: s };
  return { type, sentence: s };
}

function buildLecture(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.Science);
  const text = `The following lecture is about ${topic.toLowerCase()}. ${fact.points.map((p, i) => (i === 0 ? titleCase(p) + "." : `Furthermore, ${p}.`)).join(" ")} Overall, the lecture argues that these points are connected.`;
  return { type: "re_tell_lecture", lectureTitle: topic, lectureText: text, keywords: fact.keywords };
}

function buildSST(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.Environment);
  const text = `This talk considers ${topic.toLowerCase()}. ${fact.points.map(p => titleCase(p) + ".").join(" ")} In summary, each of these points reinforces the others.`;
  return { type: "summarize_spoken_text", audioText: text, keywords: fact.keywords };
}

function buildRwFillBlanks(difficulty: Difficulty): QuestionContent {
  const n = difficulty === "easy" ? 3 : difficulty === "medium" ? 4 : 5;
  const picked = pickMany(CLOZE_POOL, n);
  // weave into a passage
  const passage = picked.map(p => p.sentence).join(" ");
  // rebuild with markers
  let idx = 0;
  const marked = passage.replace(/\{1\}/g, () => `{${++idx}}`);
  const blanks = picked.map(p => ({ answer: p.answer, options: shuffle(p.distractors) }));
  return { type: "rw_fill_blanks", passage: marked, blanks };
}

function buildLFillBlanks(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.Health);
  const sentences = fact.points.map(p => titleCase(p) + ".");
  const audioText = `The talk is about ${topic.toLowerCase()}. ${sentences.join(" ")}`;
  // blank out one word per sentence from keywords where possible
  const blankWords: string[] = [];
  const withBlanks = sentences.map((s) => {
    const words = s.split(" ");
    const kw = fact.keywords.map(k => k.toLowerCase());
    const candidates = words.map((w, i) => ({ w, i })).filter(x => kw.some(k => x.w.toLowerCase().includes(k.split(" ")[0])) && x.w.length > 3);
    if (candidates.length && blankWords.length < 5) {
      const c = candidates[0];
      blankWords.push(c.w.replace(/[^a-zA-Z-]/g, ""));
      words[c.i] = `{${blankWords.length}}`;
    }
    return words.join(" ");
  });
  const transcript = `The talk is about ${topic.toLowerCase()}. ${withBlanks.join(" ")}`;
  return { type: "l_fill_blanks", audioText, transcript, blanks: blankWords.map(a => ({ answer: a })) };
}

function buildMcqSingle(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.Business);
  const point = pick(fact.points);
  const others = pickMany(fact.points.filter(p => p !== point), 3).map(p => titleCase(p) + ".");
  const correct = titleCase(point) + ".";
  const options = shuffle([correct, ...others]);
  return {
    type: "r_mcq_single",
    passage: `According to recent studies, ${point}, and this finding has attracted wide attention. ${fact.points.filter(p => p !== point).map(p => `Some observers note that ${p}.`).join(" ")} Experts continue to debate the implications.`,
    question: "Which statement does the passage present as the main finding?",
    options,
    answerIndex: options.indexOf(correct),
  };
}

function buildMcqMultiple(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.Technology);
  const truths = pickMany(fact.points, 2).map(p => titleCase(p) + ".");
  const wrongBank = ["The opposite outcome was reported.", "Researchers abandoned the project immediately.", "No evidence was ever collected.", "The effect disappeared entirely after one week."];
  const wrongs = pickMany(wrongBank, 2);
  const options = shuffle([...truths, ...wrongs]);
  return {
    type: "r_mcq_multiple",
    passage: `The report on ${topic.toLowerCase()} is detailed. ${fact.points.map(p => titleCase(p) + ".").join(" ")} However, it would be wrong to conclude that no evidence was collected or that the work was abandoned.`,
    question: "Which two statements are supported by the passage? (Select two)",
    options,
    answerIndices: truths.map(t => options.indexOf(t)),
  };
}

function buildReorder(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.History);
  const first = `The topic of today's discussion is ${topic.toLowerCase()}.`;
  const middles = fact.points.slice(0, 2).map(p => titleCase(p) + ".");
  const last = `Taken together, these points explain why ${topic.toLowerCase()} attracts so much attention.`;
  const sentences = [first, ...middles, last];
  return { type: "r_reorder", sentences, correctOrder: [0, 1, 2, 3] };
}

function buildHiw(): QuestionContent {
  const fact = pick(Object.values(TOPIC_FACTS).flat());
  const sentence = titleCase(pick(fact.points)) + ".";
  const words = sentence.split(" ");
  const swapBank: Record<string, string> = { the: "a", and: "but", of: "for", to: "in", more: "less", most: "few", every: "some", new: "old", first: "last", large: "small" };
  // swap 2-3 words
  const idxs: number[] = [];
  for (let i = 0; i < words.length && idxs.length < 3; i++) {
    const w = words[i].toLowerCase().replace(/[^a-z]/g, "");
    if (swapBank[w] && !idxs.includes(i)) idxs.push(i);
  }
  const audioWords = [...words];
  const transWords = [...words];
  for (const i of idxs) {
    const w = words[i].toLowerCase().replace(/[^a-z]/g, "");
    if (swapBank[w]) {
      // audio keeps original, transcript gets swapped
      transWords[i] = words[i].replace(new RegExp(w, "i"), swapBank[w]);
    }
  }
  return { type: "highlight_incorrect_words", audioText: audioWords.join(" "), transcript: transWords.join(" ") };
}

function buildSmw(topic: string): QuestionContent {
  const pairs: [string, string[]][] = [
    ["the results were checked and finally", ["published", "punished", "polished", "punctured"]],
    ["the team practised daily so the routine became", ["automatic", "academic", "artistic", "authentic"]],
    ["the river flooded because the banks had", ["eroded", "exploded", "escaped", "evolved"]],
    ["the lecture was so clear that the concept seemed", ["obvious", "ancient", "hollow", "private"]],
    ["records were kept so the pattern could be", ["verified", "varied", "buried", "hurried"]],
  ];
  const [context, opts] = pick(pairs);
  const options = shuffle(opts);
  return { type: "select_missing_word", context, options, answerIndex: options.indexOf(opts[0]) };
}

function buildHcs(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.Science);
  const audioText = `The talk will cover ${topic.toLowerCase()}. ${fact.points.map(p => titleCase(p) + ".").join(" ")}`;
  const correct = `The speaker explains that ${fact.points[0]}, and adds that ${fact.points[1]}.`;
  const wrongBank = [
    `The speaker denies that ${fact.points[0]}.`,
    `The talk describes a completely unrelated event with no mention of research.`,
    `According to the speaker, nothing at all can be concluded from the evidence presented.`,
  ];
  const options = shuffle([correct, ...pickMany(wrongBank, 2)]);
  return { type: "highlight_correct_summary", audioText, options, answerIndex: options.indexOf(correct) };
}

function buildSwt(topic: string): QuestionContent {
  const fact = TOPIC_FACTS[topic] ? pick(TOPIC_FACTS[topic]) : pick(TOPIC_FACTS.Environment);
  const passage = `Research into ${topic.toLowerCase()} has expanded rapidly. ${fact.points.map(p => titleCase(p) + ".").join(" ")} While the findings are promising, the authors caution that results from one region may not transfer everywhere.`;
  return { type: "summarize_written_text", passage, keywords: [...fact.keywords, ...pickMany(SWT_FACT_KEYS, 2)] };
}

// ------------------------------------------------------------------ main

export function offlineGenerate(type: QuestionType, difficulty: Difficulty, topic: string): SeedQuestion {
  const skillOf = (t: QuestionType): Skill =>
    (["read_aloud", "repeat_sentence", "describe_image", "re_tell_lecture", "answer_short_question"].includes(t) ? "speaking"
      : ["summarize_written_text", "write_essay"].includes(t) ? "writing"
      : ["rw_fill_blanks", "r_mcq_single", "r_mcq_multiple", "r_reorder"].includes(t) ? "reading" : "listening");

  let content: QuestionContent;
  let title = "";
  const prompts: Record<string, string> = {
    read_aloud: "Look at the text below. In 35 seconds, you must read it aloud as naturally and clearly as possible.",
    repeat_sentence: "You will hear a sentence. Please repeat it exactly as you hear it.",
    describe_image: "Look at the image below. In 25 seconds, study it and describe it in detail in 40 seconds.",
    re_tell_lecture: "You will hear a lecture. After listening, retell the lecture in your own words in 40 seconds.",
    answer_short_question: "You will hear a question. Give a brief answer in one or a few words.",
    summarize_written_text: "Read the passage and summarize it in ONE sentence of 5–75 words.",
    write_essay: "Write a 200–300 word essay on the topic below.",
    rw_fill_blanks: "Some words are missing from the text. Drag words from the box to fill the gaps.",
    r_mcq_single: "Read the text and answer the question by selecting one option.",
    r_mcq_multiple: "Read the text and select ALL options that apply.",
    r_reorder: "The text boxes are in random order. Restore the original order.",
    summarize_spoken_text: "You will hear a recording. Summarize it in 50–70 words.",
    l_fill_blanks: "You will hear a recording. Type the missing words in the transcript.",
    highlight_correct_summary: "You will hear a recording. Choose the summary that best relates to it.",
    select_missing_word: "The last word of the recording is a beep. Select the missing word.",
    highlight_incorrect_words: "Click the words in the transcript that differ from what you hear.",
    write_from_dictation: "You will hear a sentence. Type it exactly as you hear it.",
  };

  switch (type) {
    case "read_aloud": {
      const s1 = pick(SENTENCES), s2 = pick(SENTENCES), s3 = pick(SENTENCES);
      content = { type, text: `${s1} ${s2} ${s3}`.replace(/\. /g, ". ") };
      title = "Generated Text";
      break;
    }
    case "repeat_sentence":
    case "write_from_dictation":
      content = buildSentenceQuestion(type, difficulty, topic); title = type === "repeat_sentence" ? "Repeat (generated)" : "Dictation (generated)"; break;
    case "describe_image":
      content = pick(IMAGE_BANK); title = "Image (generated)"; break;
    case "re_tell_lecture": content = buildLecture(topic); title = "Lecture (generated)"; break;
    case "answer_short_question": {
      const item = pick(ASQ_BANK);
      content = { type, question: item.q, expected: item.a }; title = "Short Question (generated)"; break;
    }
    case "summarize_written_text": content = buildSwt(topic); title = "Summary (generated)"; break;
    case "write_essay": {
      const e = pick(ESSAY_PROMPTS);
      content = { type, prompt: e.prompt, topic: e.topic }; title = "Essay (generated)"; break;
    }
    case "rw_fill_blanks": content = buildRwFillBlanks(difficulty); title = "Cloze (generated)"; break;
    case "r_mcq_single": content = buildMcqSingle(topic); title = "Single Choice (generated)"; break;
    case "r_mcq_multiple": content = buildMcqMultiple(topic); title = "Multiple Choice (generated)"; break;
    case "r_reorder": content = buildReorder(topic); title = "Re-order (generated)"; break;
    case "summarize_spoken_text": content = buildSST(topic); title = "Spoken Summary (generated)"; break;
    case "l_fill_blanks": content = buildLFillBlanks(topic); title = "Blanks (generated)"; break;
    case "highlight_correct_summary": content = buildHcs(topic); title = "Correct Summary (generated)"; break;
    case "select_missing_word": content = buildSmw(topic); title = "Missing Word (generated)"; break;
    case "highlight_incorrect_words": content = buildHiw(); title = "Incorrect Words (generated)"; break;
    default:
      content = buildSentenceQuestion("repeat_sentence", difficulty, topic);
  }

  return {
    type, skill: skillOf(type), difficulty, topic,
    title, prompt: prompts[type] || "",
    content,
    explanation: "Generated offline by PTE LAB's template engine — try the AI generator with Ollama for richer variants.",
  };
}
