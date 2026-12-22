// ---------------------------------------------------------------------------
// PTE LAB — Seed question bank (100% original, PTE-style format)
// Written for PTE LAB. No proprietary Pearson or AlfaPTE content.
// ---------------------------------------------------------------------------

import type { QuestionType, Skill, Difficulty, QuestionContent, SeedQuestion } from "../types";

const P = {
  ra: "Look at the text below. In 35 seconds, you must read it aloud as naturally and clearly as possible.",
  rs: "You will hear a sentence. Please repeat it exactly as you hear it. You will hear the sentence only once.",
  di: "Look at the image below. In 25 seconds, study it and describe it in detail in 40 seconds.",
  rl: "You will hear a lecture. After listening, retell the lecture in your own words in 40 seconds.",
  asq: "You will hear a question. Give a brief answer in one or a few words.",
  swt: "Read the passage and summarize it in ONE sentence. Your response must be between 5 and 75 words.",
  essay: "Write a 200–300 word essay on the topic below.",
  rwf: "In the text below, some words are missing. Drag words from the box to fill the gaps.",
  mcs: "Read the text and answer the question by selecting one option.",
  mcm: "Read the text and answer the question by selecting all options that apply.",
  ro: "The text boxes have been placed in random order. Restore the original order.",
  sst: "You will hear a recording. Summarize it in 50–70 words.",
  lfb: "You will hear a recording. Type the missing words to complete the transcript.",
  hcs: "You will hear a recording. Choose the paragraph that best relates to it.",
  smw: "You will hear a recording. The last word is replaced by a beep. Select the missing word.",
  hiw: "You will hear a recording. Click the words in the transcript that are different from what the speaker says.",
  wfd: "You will hear a sentence. Type the sentence exactly as you hear it.",
};

export const SEED_QUESTIONS: SeedQuestion[] = [
  // ------------------------------------------------------------- SPEAKING
  {
    type: "read_aloud", skill: "speaking", difficulty: "easy", topic: "Science",
    title: "Photosynthesis", prompt: P.ra,
    content: { type: "read_aloud", text: "Photosynthesis is the process by which green plants convert sunlight into chemical energy. Using chlorophyll in their leaves, plants absorb light, take in carbon dioxide from the air, and draw water through their roots. The energy produced fuels nearly every food chain on Earth, making photosynthesis one of the most important biological processes in nature." },
    explanation: "Aim for clear pronunciation, steady pace and rising intonation on key nouns such as photosynthesis, chlorophyll and carbon dioxide.",
  },
  {
    type: "read_aloud", skill: "speaking", difficulty: "medium", topic: "History",
    title: "The Printing Press", prompt: P.ra,
    content: { type: "read_aloud", text: "The invention of the printing press in the fifteenth century transformed the circulation of knowledge in Europe. Before movable type, books were copied by hand and remained rare and expensive. Within decades of its introduction, printed volumes appeared in cities across the continent, literacy rates began to climb, and new ideas travelled faster than ever before." },
    explanation: "Keep a natural rhythm; stress the contrast between 'copied by hand' and 'printed volumes'.",
  },
  {
    type: "read_aloud", skill: "speaking", difficulty: "medium", topic: "Environment",
    title: "Ocean Currents", prompt: P.ra,
    content: { type: "read_aloud", text: "Ocean currents act like enormous conveyor belts, moving warm and cold water between the equator and the poles. Winds, the rotation of the Earth, and differences in water density all drive these flows. Currents regulate coastal climates, transport nutrients that sustain marine life, and influence weather patterns far beyond the shoreline." },
    explanation: "Watch the multi-syllable words: conveyor, rotation, density, nutrients.",
  },
  {
    type: "read_aloud", skill: "speaking", difficulty: "hard", topic: "Technology",
    title: "Machine Learning", prompt: P.ra,
    content: { type: "read_aloud", text: "Machine learning systems improve their performance not by following fixed instructions but by identifying statistical patterns in data. The larger and cleaner the training set, the more reliable the resulting model tends to be. Yet researchers caution that hidden biases in the data can quietly shape a system's decisions, which makes transparency an increasingly urgent requirement." },
    explanation: "Maintain fluency through the long second sentence; do not pause after every comma.",
  },
  {
    type: "read_aloud", skill: "speaking", difficulty: "easy", topic: "Society",
    title: "Public Libraries", prompt: P.ra,
    content: { type: "read_aloud", text: "Public libraries remain one of the few indoor spaces where anyone may spend the day without paying. Beyond lending books, they now offer internet access, language classes and quiet study areas. For many communities, the local library functions as a living room of the city, open to students, families and visitors alike." },
    explanation: "Use warm, clear intonation; this text suits a slightly conversational tone.",
  },

  {
    type: "repeat_sentence", skill: "speaking", difficulty: "easy", topic: "Education",
    title: "Repeat 1", prompt: P.rs,
    content: { type: "repeat_sentence", sentence: "The library opens at nine in the morning on weekdays." },
    explanation: "Repeat exactly: articles and prepositions carry marks.",
  },
  {
    type: "repeat_sentence", skill: "speaking", difficulty: "easy", topic: "Science",
    title: "Repeat 2", prompt: P.rs,
    content: { type: "repeat_sentence", sentence: "Water boils at a lower temperature at high altitude." },
    explanation: "Keep the phrase 'lower temperature' together.",
  },
  {
    type: "repeat_sentence", skill: "speaking", difficulty: "medium", topic: "Business",
    title: "Repeat 3", prompt: P.rs,
    content: { type: "repeat_sentence", sentence: "The quarterly report suggests that consumer confidence has improved slightly." },
    explanation: "Do not add or drop the auxiliary 'has'.",
  },
  {
    type: "repeat_sentence", skill: "speaking", difficulty: "medium", topic: "Environment",
    title: "Repeat 4", prompt: P.rs,
    content: { type: "repeat_sentence", sentence: "Solar panels convert sunlight directly into electricity without moving parts." },
    explanation: "Stress the content words: solar, panels, convert, sunlight, electricity.",
  },
  {
    type: "repeat_sentence", skill: "speaking", difficulty: "hard", topic: "Technology",
    title: "Repeat 5", prompt: P.rs,
    content: { type: "repeat_sentence", sentence: "Researchers discovered that the algorithm performed poorly on data it had never encountered." },
    explanation: "A long sentence — chunk it into three breath groups.",
  },
  {
    type: "repeat_sentence", skill: "speaking", difficulty: "hard", topic: "Health",
    title: "Repeat 6", prompt: P.rs,
    content: { type: "repeat_sentence", sentence: "Regular moderate exercise is generally more sustainable than intensive training." },
    explanation: "Say 'more sustainable' clearly; do not merge the words.",
  },

  {
    type: "describe_image", skill: "speaking", difficulty: "easy", topic: "Business",
    title: "Monthly Sales", prompt: P.di,
    content: { type: "describe_image", image: { kind: "bar", title: "Café Revenue by Month (thousand dollars)", categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "Revenue", values: [12, 15, 13, 19, 22, 27] }] }, talkingPoints: ["steady rise after February", "peak in June at 27 thousand", "spring promotion may explain growth"] },
    explanation: "Structure: introduce the chart, describe the main trend, mention the highest and lowest values, conclude with a possible reason.",
  },
  {
    type: "describe_image", skill: "speaking", difficulty: "medium", topic: "Environment",
    title: "Recycling Rate", prompt: P.di,
    content: { type: "describe_image", image: { kind: "line", title: "City Recycling Rate 2015–2024 (%)", categories: ["2015", "2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024"], series: [{ name: "Rate", values: [21, 24, 26, 31, 34, 33, 39, 42, 45, 49] }] }, talkingPoints: ["overall upward trend", "brief dip in 2020", "nearly doubled over the decade"] },
    explanation: "Describe overall direction first, then notable fluctuations such as the 2020 dip.",
  },
  {
    type: "describe_image", skill: "speaking", difficulty: "medium", topic: "Society",
    title: "Transport Modes", prompt: P.di,
    content: { type: "describe_image", image: { kind: "pie", title: "Commuters by Transport Mode", slices: [{ label: "Private car", value: 46 }, { label: "Bus", value: 24 }, { label: "Train", value: 18 }, { label: "Bicycle", value: 7 }, { label: "Walking", value: 5 }] }, talkingPoints: ["cars dominate almost half", "public transport combined is 42 percent", "green modes remain a minority"] },
    explanation: "Begin with the largest slice, compare categories, end with an implication.",
  },
  {
    type: "describe_image", skill: "speaking", difficulty: "easy", topic: "Science",
    title: "Water Cycle", prompt: P.di,
    content: { type: "describe_image", image: { kind: "process", title: "The Water Cycle", steps: ["Evaporation", "Condensation", "Precipitation", "Collection"] }, talkingPoints: ["cyclical process", "sun drives evaporation", "order of stages"] },
    explanation: "For process diagrams, explain each stage in order and close by noting the cycle repeats.",
  },
  {
    type: "describe_image", skill: "speaking", difficulty: "hard", topic: "Education",
    title: "Study Hours vs Score", prompt: P.di,
    content: { type: "describe_image", image: { kind: "bar", title: "Average Exam Score by Weekly Study Hours", categories: ["0–2 h", "2–5 h", "5–10 h", "10+ h"], series: [{ name: "Score", values: [54, 62, 74, 71] }] }, talkingPoints: ["scores rise with study time", "plateau or slight drop beyond ten hours", "suggests rest matters too"] },
    explanation: "Mention the surprising final data point — examiners reward interpretation, not just listing.",
  },

  {
    type: "re_tell_lecture", skill: "speaking", difficulty: "medium", topic: "Environment",
    title: "Urban Beekeeping", prompt: P.rl,
    content: { type: "re_tell_lecture", lectureTitle: "Urban beekeeping", lectureText: "Today I want to talk about urban beekeeping. In the past decade, city rooftops have become home to thousands of beehives. Bees pollinate a third of the food we eat, so their decline in rural areas worries scientists. Urban hives often produce more honey than rural ones because city gardens offer a longer flowering season and fewer pesticides. However, researchers warn that too many hives in one district can outcompete wild pollinators.", keywords: ["urban", "beehives", "pollinate", "honey", "pesticides", "wild pollinators"] },
    explanation: "Retell the main points: growth of urban hives, why bees matter, the advantage of city gardens, and the warning about wild pollinators.",
  },
  {
    type: "re_tell_lecture", skill: "speaking", difficulty: "medium", topic: "Business",
    title: "Four-Day Work Week", prompt: P.rl,
    content: { type: "re_tell_lecture", lectureTitle: "The four-day working week", lectureText: "The lecture discusses a trial of the four-day working week. Dozens of companies reduced hours without cutting pay. Most firms reported unchanged or improved productivity, and staff took fewer sick days. Volunteers also said they spent more time with family. Critics, though, argue that the model suits office jobs but not shift work such as hospitals.", keywords: ["four-day week", "productivity", "sick days", "family", "shift work", "critics"] },
    explanation: "Cover both sides: the trial's positive results and the critics' concern about shift work.",
  },
  {
    type: "re_tell_lecture", skill: "speaking", difficulty: "hard", topic: "Science",
    title: "Sleep and Memory", prompt: P.rl,
    content: { type: "re_tell_lecture", lectureTitle: "Sleep and memory", lectureText: "This lecture is about the relationship between sleep and memory. During deep sleep, the brain replays the day's experiences, transferring them from short-term storage in the hippocampus to long-term regions of the cortex. Experiments show that people who sleep after learning a task remember it better than those who stay awake. Even a short nap appears to help.", keywords: ["deep sleep", "memory", "hippocampus", "cortex", "replays", "experiments"] },
    explanation: "Retell: brain replays experiences in deep sleep, memory moves from hippocampus to cortex, experiments support the effect.",
  },

  {
    type: "answer_short_question", skill: "speaking", difficulty: "easy", topic: "Science",
    title: "Short 1", prompt: P.asq,
    content: { type: "answer_short_question", question: "What instrument measures temperature?", expected: ["thermometer"] },
    explanation: "Answer: thermometer.",
  },
  {
    type: "answer_short_question", skill: "speaking", difficulty: "easy", topic: "Society",
    title: "Short 2", prompt: P.asq,
    content: { type: "answer_short_question", question: "What do we call a doctor who treats teeth?", expected: ["dentist"] },
    explanation: "Answer: dentist.",
  },
  {
    type: "answer_short_question", skill: "speaking", difficulty: "easy", topic: "Education",
    title: "Short 3", prompt: P.asq,
    content: { type: "answer_short_question", question: "What is the name for the qualification students receive at university?", expected: ["degree", "diploma"] },
    explanation: "Answer: degree (diploma accepted).",
  },
  {
    type: "answer_short_question", skill: "speaking", difficulty: "medium", topic: "Business",
    title: "Short 4", prompt: P.asq,
    content: { type: "answer_short_question", question: "What word describes money a company earns after subtracting its costs?", expected: ["profit"] },
    explanation: "Answer: profit.",
  },
  {
    type: "answer_short_question", skill: "speaking", difficulty: "medium", topic: "Environment",
    title: "Short 5", prompt: P.asq,
    content: { type: "answer_short_question", question: "What process turns liquid water into vapour?", expected: ["evaporation", "evaporate"] },
    explanation: "Answer: evaporation.",
  },
  {
    type: "answer_short_question", skill: "speaking", difficulty: "hard", topic: "Arts",
    title: "Short 6", prompt: P.asq,
    content: { type: "answer_short_question", question: "In a theatre, what is the area where the audience sits called?", expected: ["auditorium", "the stalls", "stalls"] },
    explanation: "Answer: auditorium.",
  },

  // ------------------------------------------------------------- WRITING
  {
    type: "summarize_written_text", skill: "writing", difficulty: "medium", topic: "Technology",
    title: "Remote Work", prompt: P.swt,
    content: { type: "summarize_written_text", passage: "Remote work has moved from a rare perk to a mainstream arrangement in a single decade. Companies report lower office costs and access to wider talent pools, while many employees value the disappearance of the daily commute. Yet the shift is not without costs. New staff find it harder to absorb workplace culture, spontaneous collaboration has declined, and some managers struggle to evaluate performance they cannot observe. Hybrid schedules, which combine home and office days, have emerged as the compromise most firms now experiment with.", keywords: ["remote work", "office costs", "talent", "commute", "culture", "hybrid"] },
    explanation: "One sentence, 5–75 words, covering the main argument and the conclusion.",
  },
  {
    type: "summarize_written_text", skill: "writing", difficulty: "medium", topic: "Environment",
    title: "Plastic in Oceans", prompt: P.swt,
    content: { type: "summarize_written_text", passage: "Every year an estimated eight million tonnes of plastic enter the oceans, joining currents that carry fragments to the most distant shorelines. Larger pieces break down into microplastics, which fish and shellfish ingest, introducing them into the human food chain. Cleanup projects remove a fraction of a percent of the total, so attention is turning to the source. Bans on single-use items, deposits on bottles and redesigned packaging have reduced plastic waste in the cities that adopted them.", keywords: ["plastic", "oceans", "microplastics", "food chain", "bans", "packaging"] },
    explanation: "Focus on the causal chain: scale of the problem, why cleanup fails, the new focus on prevention.",
  },
  {
    type: "summarize_written_text", skill: "writing", difficulty: "hard", topic: "Education",
    title: "Standardized Testing", prompt: P.swt,
    content: { type: "summarize_written_text", passage: "Standardized tests were introduced to make school admissions fair, replacing personal interviews that favoured the well-connected. Defenders argue that a common exam gives every student the same target and produces numbers that can be compared across schools. Critics respond that scores track family income more closely than ability, and that teaching to the test narrows the curriculum. Some universities have dropped the requirement, only to find that other parts of the application are even easier for wealthy families to game.", keywords: ["standardized tests", "fair", "compare", "income", "curriculum", "wealth"] },
    explanation: "Capture the paradox: tests designed for fairness still reflect wealth, and so do the alternatives.",
  },
  {
    type: "summarize_written_text", skill: "writing", difficulty: "easy", topic: "Health",
    title: "Walking", prompt: P.swt,
    content: { type: "summarize_written_text", passage: "Walking is the most accessible form of exercise available, requiring no equipment beyond comfortable shoes. Studies tracking large populations over decades find that thirty minutes of brisk walking a day reduces the risk of heart disease, type two diabetes and depression. Importantly, the benefit appears at surprisingly low intensities; a stroll is far better than nothing. Cities that widened footpaths and created parks saw measurable increases in daily walking.", keywords: ["walking", "exercise", "heart disease", "diabetes", "footpaths", "parks"] },
    explanation: "Combine the two ideas: modest walking has real health benefits, and urban design increases walking.",
  },

  {
    type: "write_essay", skill: "writing", difficulty: "medium", topic: "Technology",
    title: "AI and Jobs", prompt: P.essay,
    content: { type: "write_essay", prompt: "Artificial intelligence will change many jobs within the next decade. Do you agree that governments should fund free retraining programs for workers whose roles are automated? Support your position with reasons and examples.", topic: "AI and employment" },
    explanation: "Take a clear position, develop two supporting paragraphs with examples, acknowledge the counter-argument, and conclude.",
  },
  {
    type: "write_essay", skill: "writing", difficulty: "medium", topic: "Environment",
    title: "Climate Responsibility", prompt: P.essay,
    content: { type: "write_essay", prompt: "Climate change is a global problem, but should responsibility for solving it fall mainly on governments, on companies, or on individuals? Discuss and justify your view.", topic: "climate responsibility" },
    explanation: "Compare the three actors, argue for a distribution of responsibility, and support it with examples.",
  },
  {
    type: "write_essay", skill: "writing", difficulty: "hard", topic: "Education",
    title: "University Value", prompt: P.essay,
    content: { type: "write_essay", prompt: "Many successful entrepreneurs never finished university, and online courses are cheaper than degrees. In this situation, is a university education still worth its cost? Argue your position with reasons and examples.", topic: "value of university" },
    explanation: "Weigh cost against benefits beyond salary — networks, credentials, research skills — with concrete examples.",
  },
  {
    type: "write_essay", skill: "writing", difficulty: "easy", topic: "Society",
    title: "City vs Country", prompt: P.essay,
    content: { type: "write_essay", prompt: "Some people prefer living in large cities, while others prefer small towns or the countryside. Compare the advantages of each and state which you prefer and why.", topic: "city and country life" },
    explanation: "A classic compare-and-contrast: organize by aspect (work, cost, community, nature), then state your preference.",
  },

  // ------------------------------------------------------------- READING
  {
    type: "rw_fill_blanks", skill: "reading", difficulty: "medium", topic: "History",
    title: "The Silk Road", prompt: P.rwf,
    content: { type: "rw_fill_blanks", passage: "The Silk Road was a network of trade routes that {1} East Asia with the Mediterranean. Merchants moved silk, spices and silver, but the routes carried more than goods. Ideas, religions and technologies travelled with the {2}, so that inventions such as paper reached Europe centuries after their {3} in China. The road declined when sea routes became {4}, yet its legacy remains visible in the diverse cultures along its path.", blanks: [
      { answer: "connected", options: ["connected", "confused", "compared", "collected"] },
      { answer: "traders", options: ["traders", "treasures", "temples", "tariffs"] },
      { answer: "appearance", options: ["appearance", "disappearance", "arrangement", "amusement"] },
      { answer: "cheaper", options: ["cheaper", "charter", "chiller", "chapters"] },
    ] },
    explanation: "connected / traders / appearance / cheaper — each blank needs a word that fits both grammar and meaning.",
  },
  {
    type: "rw_fill_blanks", skill: "reading", difficulty: "hard", topic: "Science",
    title: "Vaccines", prompt: P.rwf,
    content: { type: "rw_fill_blanks", passage: "Vaccines work by training the immune system to {1} a threat before it appears. They contain a harmless fragment or weakened form of a virus, which the body learns to recognize and {2}. Once vaccinated, a person who later meets the real virus will usually {3} the infection rapidly, or avoid symptoms altogether. Widespread vaccination also protects those who cannot be vaccinated, a phenomenon known as {4} immunity.", blanks: [
      { answer: "recognize", options: ["recognize", "organize", "memorize", "criticize"] },
      { answer: "attack", options: ["attack", "attract", "attach", "adapt"] },
      { answer: "control", options: ["control", "contract", "console", "consist"] },
      { answer: "herd", options: ["herd", "hard", "heard", "hoard"] },
    ] },
    explanation: "recognize / attack / control / herd.",
  },
  {
    type: "rw_fill_blanks", skill: "reading", difficulty: "easy", topic: "Society",
    title: "Public Transport", prompt: P.rwf,
    content: { type: "rw_fill_blanks", passage: "Cities that {1} in public transport enjoy cleaner air and less congestion. Buses and trains move far more people per lane than private cars, which makes them an efficient use of {2} space. Affordable fares also give low-income residents access to jobs and services across the city. For these reasons, many planners now {3} transport investment before road expansion, arguing that a good network is the {4} of a healthy city.", blanks: [
      { answer: "invest", options: ["invest", "insist", "invite", "invent"] },
      { answer: "limited", options: ["limited", "limber", "literal", "likely"] },
      { answer: "prioritize", options: ["prioritize", "privatize", "penalize", "publicize"] },
      { answer: "backbone", options: ["backbone", "background", "backup", "backfire"] },
    ] },
    explanation: "invest / limited / prioritize / backbone.",
  },
  {
    type: "rw_fill_blanks", skill: "reading", difficulty: "hard", topic: "Arts",
    title: "Photography", prompt: P.rwf,
    content: { type: "rw_fill_blanks", passage: "When photography was invented, painters feared the new technology would {1} their profession. Instead, it liberated them. Freed from the duty to copy appearances, artists turned toward {2} of colour, feeling and form that a camera could not capture. Movements such as Impressionism and later Cubism explored perception itself, showing a scene from many angles at once. Photography did not end painting; it {3} the question of what painting was for, and modern art is the {4} of that debate.", blanks: [
      { answer: "destroy", options: ["destroy", "deploy", "decorate", "describe"] },
      { answer: "experiments", options: ["experiments", "expenses", "exceptions", "exhibitions"] },
      { answer: "sharpened", options: ["sharpened", "sheltered", "shortened", "shattered"] },
      { answer: "outcome", options: ["outcome", "outline", "outset", "outfit"] },
    ] },
    explanation: "destroy / experiments / sharpened / outcome.",
  },

  {
    type: "r_mcq_single", skill: "reading", difficulty: "medium", topic: "Science",
    title: "Coral Bleaching", prompt: P.mcs,
    content: { type: "r_mcq_single", passage: "Coral reefs owe their colour to algae living inside their tissues. When water stays too warm for too long, corals expel the algae, losing both their colour and their main food source — a process called bleaching. Bleached corals are not dead, and if temperatures fall quickly they can recover. Repeated bleaching, however, kills the coral. Because marine heatwaves are becoming more frequent, recovery windows are shrinking.", question: "According to the text, what is the direct cause of coral bleaching?", options: [
      "Algae leaving the coral tissue", "Boat traffic near reefs", "Lack of sunlight in deep water", "Overfishing of parrotfish"], answerIndex: 0 },
    explanation: "The text states corals expel the algae when water stays warm — bleaching is caused by the algae leaving.",
  },
  {
    type: "r_mcq_single", skill: "reading", difficulty: "medium", topic: "Business",
    title: "Subscription Pricing", prompt: P.mcs,
    content: { type: "r_mcq_single", passage: "Software companies prefer subscriptions because they smooth revenue: instead of one large payment, the firm receives a predictable monthly income that investors value more highly. Subscriptions also encourage continuous improvement, since customers can cancel the moment the product falls behind. The drawback is that buyers become sensitive to price rises in a way that one-off purchasers never were.", question: "Why do investors tend to value subscription revenue more highly?", options: [
      "It is more predictable", "It avoids all taxes", "It requires no product updates", "It grows faster than inflation"], answerIndex: 0 },
    explanation: "Passage: 'predictable monthly income that investors value more highly' — predictability is the key.",
  },
  {
    type: "r_mcq_single", skill: "reading", difficulty: "hard", topic: "History",
    title: "Rosetta Stone", prompt: P.mcs,
    content: { type: "r_mcq_single", passage: "The Rosetta Stone carries one decree carved in three scripts: hieroglyphic, demotic and ancient Greek. For fourteen centuries hieroglyphs had been unreadable, but because scholars could still read Greek, the stone offered a key. Champollion's breakthrough in 1822 came from matching royal names enclosed in oval rings, whose phonetic spellings could be checked against the Greek text. Within a generation, temple inscriptions across Egypt became readable documents.", question: "What feature of the stone made the decipherment possible?", options: [
      "The same text in a known and an unknown script", "A dictionary carved on the reverse", "A translation into Latin below the Greek", "Symbols left by an earlier Roman expedition"], answerIndex: 0 },
    explanation: "Decipherment relied on parallel scripts — known Greek alongside unknown hieroglyphs.",
  },
  {
    type: "r_mcq_single", skill: "reading", difficulty: "easy", topic: "Health",
    title: "Hydration", prompt: P.mcs,
    content: { type: "r_mcq_single", passage: "The widely repeated advice to drink eight glasses of water a day has no clear scientific origin. The body regulates its water balance remarkably well, and food — fruit, soup, even bread — contributes a large share of daily fluid intake. Thirst is a reliable guide for most healthy people. Exceptions include hot climates, endurance exercise and illness, where losses exceed what thirst alone signals.", question: "What does the passage suggest about daily water needs?", options: [
      "Food also provides a significant amount of fluid", "Eight glasses is the minimum for adults", "Only bottled water counts", "Thirst should be ignored until evening"], answerIndex: 0 },
    explanation: "The passage notes food contributes a large share of daily fluid intake.",
  },

  {
    type: "r_mcq_multiple", skill: "reading", difficulty: "medium", topic: "Environment",
    title: "Wind Power", prompt: P.mcm,
    content: { type: "r_mcq_multiple", passage: "Wind power has become one of the cheapest sources of new electricity in windy regions. Turbines produce no carbon emissions while generating, and farmland beneath them can still be cultivated. Challenges remain: wind is intermittent, so systems need backup or storage; the best sites are often far from cities, requiring long transmission lines; and some communities object to the visual impact on landscapes.", question: "According to text, which statements are true? (Select two)", options: [
      "Wind farms can share land with agriculture", "Wind generation emits no carbon while producing", "Wind power is now the cheapest electricity everywhere", "Turbines eliminate the need for backup power"], answerIndices: [0, 1] },
    explanation: "True: turbines emit no carbon while generating, and farmland beneath can still be cultivated. False: 'cheapest in windy regions' not everywhere; backup still needed.",
  },
  {
    type: "r_mcq_multiple", skill: "reading", difficulty: "hard", topic: "Technology",
    title: "Open Source", prompt: P.mcm,
    content: { type: "r_mcq_multiple", passage: "Open-source software gives anyone the right to read, modify and redistribute code. This transparency allows thousands of volunteers to find bugs quickly, which is why open-source operating systems now run most web servers. Yet openness does not guarantee quality: abandoned projects accumulate security holes, and companies that depend on them sometimes maintain critical code quietly at their own expense.", question: "Which two ideas are stated in the passage? (Select two)", options: [
      "Transparency helps volunteers find defects quickly", "Open-source projects maintain themselves automatically", "Some companies quietly fund maintenance of projects they rely on", "Open source always produces higher quality than proprietary code"], answerIndices: [0, 2] },
    explanation: "Stated: transparency enables quick bug discovery; companies maintain critical code at their own expense.",
  },
  {
    type: "r_mcq_multiple", skill: "reading", difficulty: "easy", topic: "Travel",
    title: "Rail Travel", prompt: P.mcm,
    content: { type: "r_mcq_multiple", passage: "High-speed rail competes with airlines on routes under about eight hundred kilometres. Trains deliver passengers to city centres, avoiding long airport transfers, and use far less energy per passenger than flying. Critics point to enormous construction costs and decades of planning. Where lines exist, however, they routinely capture most of the travel market on their corridors.", question: "Which statements about high-speed rail does the passage support? (Select two)", options: [
      "It saves energy per passenger compared with flying", "It is cheapest to build in mountainous areas", "On served corridors it often takes market share from planes", "Journeys under 200 km are its main market"], answerIndices: [0, 2] },
    explanation: "Supported: lower energy per passenger; capture of most travel market on corridors.",
  },

  {
    type: "r_reorder", skill: "reading", difficulty: "medium", topic: "Science",
    title: "Tea", prompt: P.ro,
    content: { type: "r_reorder", sentences: [
      "According to legend, tea was discovered in China when leaves drifted into an emperor's boiling water.",
      "For centuries the drink remained a Chinese secret, guarded as closely as silk-making.",
      "In the nineteenth century British traders planted tea in India to break the Chinese monopoly.",
      "Today India is among the largest tea producers, and tea is the most consumed beverage in the world after water.",
    ], correctOrder: [0, 1, 2, 3] },
    explanation: "Chronological order: legend of discovery → guarded secret → British planting in India → today's scale.",
  },
  {
    type: "r_reorder", skill: "reading", difficulty: "hard", topic: "Business",
    title: "Coffee Houses", prompt: P.ro,
    content: { type: "r_reorder", sentences: [
      "The first coffee houses appeared in the Middle East in the sixteenth century and spread rapidly to Europe.",
      "In London they became known as penny universities, since the price of a cup bought access to debate.",
      "Merchants gathered there to exchange news, and some firms, such as insurers at Lloyd's, began as coffee-house tables.",
      "Historians argue that these rooms shaped modern public life almost as much as the coffee they served.",
    ], correctOrder: [0, 1, 2, 3] },
    explanation: "Order follows the historical development: appearance → nickname → commercial origin → historians' view.",
  },
  {
    type: "r_reorder", skill: "reading", difficulty: "easy", topic: "Education",
    title: "Note-Taking", prompt: P.ro,
    content: { type: "r_reorder", sentences: [
      "Effective note-taking begins before the lecture, with a quick scan of the assigned readings.",
      "During the lecture, notes should record ideas rather than every spoken word.",
      "Within twenty-four hours, students who rewrite their notes remember significantly more a week later.",
      "The final step is teaching the material to someone else, which exposes any gaps that remain.",
    ], correctOrder: [0, 1, 2, 3] },
    explanation: "Sequence: preparation → during lecture → rewriting → teaching.",
  },

  // ------------------------------------------------------------- LISTENING
  {
    type: "summarize_spoken_text", skill: "listening", difficulty: "medium", topic: "Environment",
    title: "City Trees", prompt: P.sst,
    content: { type: "summarize_spoken_text", audioText: "This lecture concerns street trees in cities. Trees cool streets by several degrees in summer, because shade and water released through their leaves lower the surrounding air temperature. They also trap fine dust and reduce flood risk by absorbing rainwater. Studies in several capitals found that tree-lined streets increased nearby property values and retail spending. The main obstacle is maintenance: young trees need watering for their first three years, and many cities plant far more than they can care for.", keywords: ["street trees", "cool", "shade", "flood", "property values", "maintenance"] },
    explanation: "Cover benefits (cooling, dust, floods, value) and the maintenance obstacle, in 50–70 words.",
  },
  {
    type: "summarize_spoken_text", skill: "listening", difficulty: "easy", topic: "Health",
    title: "Breakfast", prompt: P.sst,
    content: { type: "summarize_spoken_text", audioText: "The talk examines whether breakfast truly is the most important meal. Children who eat breakfast perform measurably better on morning tests at school. For adults, however, controlled trials find little difference in weight between eaters and skippers. The speaker suggests the childhood evidence is strong because young brains drain their energy stores overnight, whereas adults regulate appetite well. The conclusion is that breakfast matters most for growing bodies rather than for every adult.", keywords: ["breakfast", "children", "performance", "adults", "weight", "evidence"] },
    explanation: "Summarize the contrast: strong evidence for children, weak for adults.",
  },
  {
    type: "summarize_spoken_text", skill: "listening", difficulty: "hard", topic: "Technology",
    title: "Undersea Cables", prompt: P.sst,
    content: { type: "summarize_spoken_text", audioText: "Ninety-nine percent of intercontinental internet traffic travels through fibre-optic cables on the seabed, not satellites. Each cable contains a few fibre pairs thinner than hair, amplified every eighty kilometres by lasers. Cables fail regularly — anchors, earthquakes and the occasional shark bite — so fleets of repair ships keep them working. Because nearly all traffic depends on a small number of landing stations, governments now treat cable routes as strategic infrastructure.", keywords: ["cables", "seabed", "fibre", "repair", "landing stations", "strategic"] },
    explanation: "Include the surprising fact, how cables work, failure risk, and the strategic conclusion.",
  },

  {
    type: "l_fill_blanks", skill: "listening", difficulty: "medium", topic: "Science",
    title: "Bees Lecture", prompt: P.lfb,
    content: { type: "l_fill_blanks", audioText: "Honeybees communicate the location of food through a waggle dance. The angle of the dance relative to the vertical shows the direction of the sun, while its duration signals distance. Other bees following the dance can locate flowers several kilometres away.", transcript: "Honeybees communicate the location of {1} through a waggle dance. The {2} of the dance relative to the vertical shows the direction of the sun, while its {3} signals distance. Other bees following the dance can locate flowers several {4} away.", blanks: [{ answer: "food" }, { answer: "angle" }, { answer: "duration" }, { answer: "kilometres" }] },
    explanation: "food / angle / duration / kilometres — spelling counts.",
  },
  {
    type: "l_fill_blanks", skill: "listening", difficulty: "hard", topic: "Business",
    title: "Brand Loyalty", prompt: P.lfb,
    content: { type: "l_fill_blanks", audioText: "Brand loyalty begins with habit but survives only through trust. Customers forgive one poor experience when the brand has a history of fairness, yet a second failure usually ends the relationship. Companies therefore invest more in service recovery than in advertising.", transcript: "Brand loyalty begins with {1} but survives only through {2}. Customers forgive one poor experience when the brand has a history of {3}, yet a second failure usually ends the {4}. Companies therefore invest more in service {5} than in advertising.", blanks: [{ answer: "habit" }, { answer: "trust" }, { answer: "fairness" }, { answer: "relationship" }, { answer: "recovery" }] },
    explanation: "habit / trust / fairness / relationship / recovery.",
  },
  {
    type: "l_fill_blanks", skill: "listening", difficulty: "easy", topic: "Education",
    title: "Lecture Notes", prompt: P.lfb,
    content: { type: "l_fill_blanks", audioText: "Good lecture notes are short, structured and reviewed. Writing fewer, clearer points beats copying slides. Reviewing notes within a day roughly doubles what you remember a week later.", transcript: "Good lecture notes are {1}, structured and {2}. Writing fewer, clearer points beats {3} slides. Reviewing notes within a {4} roughly doubles what you remember a week later.", blanks: [{ answer: "short" }, { answer: "reviewed" }, { answer: "copying" }, { answer: "day" }] },
    explanation: "short / reviewed / copying / day.",
  },

  {
    type: "highlight_correct_summary", skill: "listening", difficulty: "medium", topic: "Environment",
    title: "Mangroves", prompt: P.hcs,
    content: { type: "highlight_correct_summary", audioText: "In today's talk I will discuss mangrove forests. Mangroves grow where rivers meet the sea, in salty water that kills ordinary trees. Their tangled roots slow storms, protect coastlines from erosion and shelter young fish. Despite covering a tiny fraction of the tropical coast, mangroves store several times more carbon per hectare than rainforest, and when drained for shrimp farms they release it back into the atmosphere.", options: [
      "Mangroves thrive in salty coastal water where their roots shield shorelines and nurture young fish, and although their area is small they store remarkable amounts of carbon that is released when they are drained.", "Mangroves are ordinary tropical trees that grow best in freshwater swamps far from the sea, where they face fewer storms.", "The talk mainly argues that shrimp farming is the only economic activity possible in mangrove regions and should be expanded.", "Coral reefs and mangroves are identical ecosystems that provide the same services to coastal communities."], answerIndex: 0 },
    explanation: "The correct summary captures habitat, protective function, carbon storage and the risk from drainage.",
  },
  {
    type: "highlight_correct_summary", skill: "listening", difficulty: "easy", topic: "Health",
    title: "Sugar Labels", prompt: P.hcs,
    content: { type: "highlight_correct_summary", audioText: "This short talk is about sugar in processed food. Food labels list sugar under dozens of names, from maltose to fruit concentrate, which makes tracking intake difficult. Public health teams now push manufacturers to simplify labelling with clear teaspoon counts. Early trials suggest shoppers buy fewer sweetened drinks when the teaspoon figure is displayed at eye level.", options: [
      "Hidden sugar names on labels make intake hard to track, so health teams are testing simplified teaspoon labels that appear to reduce purchases of sweetened drinks.", "Sugar is harmless when consumed in moderation, and the talk recommends eating more fruit to replace artificial sweeteners.", "The talk explains how to manufacture maltose from fruit concentrate in industrial quantities.", "Governments have banned all sugar from processed foods, and the talk describes the timetable for the ban."], answerIndex: 0 },
    explanation: "Correct: hidden names, difficulty tracking, new labels, effect on purchases.",
  },
  {
    type: "highlight_correct_summary", skill: "listening", difficulty: "hard", topic: "Technology",
    title: "3D Printing", prompt: P.hcs,
    content: { type: "highlight_correct_summary", audioText: "Three-dimensional printing builds objects layer by layer from a digital file. Cheap home printers can now produce toys and simple tools, but industry adopted the technology much earlier, printing aircraft parts and medical implants tailored to individual patients. The next frontier is printed housing: a machine that extrudes concrete can finish a small house's walls in a day, though building codes are struggling to catch up.", options: [
      "While domestic printers produce small items, industry has long used 3D printing for custom parts, and printed houses are emerging faster than regulations can adapt.", "Three-dimensional printing was invented last year and remains too expensive for any practical application.", "The talk focuses on teaching children to print toys at school as a replacement for physical education.", "Printed housing has completely replaced traditional construction worldwide according to the speaker."], answerIndex: 0 },
    explanation: "The summary must capture both the industrial adoption and the regulatory lag in housing.",
  },

  {
    type: "select_missing_word", skill: "listening", difficulty: "easy", topic: "Education",
    title: "Missing 1", prompt: P.smw,
    content: { type: "select_missing_word", context: "Students who spread revision over several weeks remember far more than those who", options: ["cram", "sleep", "travel", "sing"], answerIndex: 0 },
    explanation: "The sentence contrasts spaced revision with last-minute cramming.",
  },
  {
    type: "select_missing_word", skill: "listening", difficulty: "medium", topic: "Science",
    title: "Missing 2", prompt: P.smw,
    content: { type: "select_missing_word", context: "The telescope's mirror was so precisely polished that it could detect a candle on the", options: ["moon", "road", "table", "shore"], answerIndex: 0 },
    explanation: "The classic description of telescope sensitivity uses a candle on the moon.",
  },
  {
    type: "select_missing_word", skill: "listening", difficulty: "medium", topic: "Business",
    title: "Missing 3", prompt: P.smw,
    content: { type: "select_missing_word", context: "The startup kept its prices low to win market share, expecting profits to", options: ["follow", "collapse", "vanish", "freeze"], answerIndex: 0 },
    explanation: "The strategy of low prices first expects profits to follow.",
  },
  {
    type: "select_missing_word", skill: "listening", difficulty: "hard", topic: "Environment",
    title: "Missing 4", prompt: P.smw,
    content: { type: "select_missing_word", context: "Because wetlands absorb floodwater like a sponge, draining them makes downstream flooding", options: ["worse", "illegal", "cheaper", "seasonal"], answerIndex: 0 },
    explanation: "Removing the sponge effect makes flooding worse.",
  },

  {
    type: "highlight_incorrect_words", skill: "listening", difficulty: "medium", topic: "Science",
    title: "Volcano", prompt: P.hiw,
    content: { type: "highlight_incorrect_words", audioText: "Most volcanoes sit near the edges of tectonic plates, where magma rises through cracks in the crust. When pressure builds, eruption follows, sending ash clouds that can cool the climate for months.", transcript: "Most volcanoes sit near the edges of tectonic plates, where water rises through cracks in the ground. When pressure builds, eruption follows, sending ash clouds that can cool the weather for months." },
    explanation: "Incorrect words: water (should be magma), ground (crust), weather (climate).",
  },
  {
    type: "highlight_incorrect_words", skill: "listening", difficulty: "hard", topic: "Business",
    title: "Trade Fair", prompt: P.hiw,
    content: { type: "highlight_incorrect_words", audioText: "The annual trade fair attracted two hundred exhibitors from thirty countries, filling four exhibition halls. Organizers credited a new mobile application that matched buyers with suppliers before the event opened, doubling the number of scheduled meetings.", transcript: "The annual trade fair attracted two hundred exhibitors from thirty factories, filling four exhibition halls. Organizers credited a new mobile application that matched buyers with suppliers before the event closed, doubling the number of scheduled contracts." },
    explanation: "Incorrect words: factories (countries), closed (opened), contracts (meetings).",
  },
  {
    type: "highlight_incorrect_words", skill: "listening", difficulty: "easy", topic: "Health",
    title: "Sleep Habits", prompt: P.hiw,
    content: { type: "highlight_incorrect_words", audioText: "Researchers surveyed a thousand adults about their evening habits and found that screen use before bed delayed sleep by nearly forty minutes. Reading a printed book, by contrast, had no measurable effect on the time needed to fall asleep.", transcript: "Researchers surveyed a thousand adults about their morning habits and found that screen use before bed delayed sleep by nearly forty minutes. Reading a printed book, by contrast, had no measurable effect on the time needed to fall asleep." },
    explanation: "Incorrect word: morning (evening).",
  },

  {
    type: "write_from_dictation", skill: "listening", difficulty: "easy", topic: "Education",
    title: "Dictation 1", prompt: P.wfd,
    content: { type: "write_from_dictation", sentence: "The seminar will begin at two o'clock in the main lecture hall." },
    explanation: "Exact words, correct spelling and punctuation.",
  },
  {
    type: "write_from_dictation", skill: "listening", difficulty: "medium", topic: "Science",
    title: "Dictation 2", prompt: P.wfd,
    content: { type: "write_from_dictation", sentence: "Researchers observed that the birds returned to the same nesting site each spring." },
    explanation: "Watch the plural 'birds' and the spelling 'nesting site'.",
  },
  {
    type: "write_from_dictation", skill: "listening", difficulty: "medium", topic: "Business",
    title: "Dictation 3", prompt: P.wfd,
    content: { type: "write_from_dictation", sentence: "The committee will publish its final recommendations by the end of next month." },
    explanation: "Note the possessive 'its' without an apostrophe.",
  },
  {
    type: "write_from_dictation", skill: "listening", difficulty: "hard", topic: "Technology",
    title: "Dictation 4", prompt: P.wfd,
    content: { type: "write_from_dictation", sentence: "Software updates are usually installed automatically when the device is connected to power." },
    explanation: "Long sentence — listen for the passive 'is connected'.",
  },
  {
    type: "write_from_dictation", skill: "listening", difficulty: "easy", topic: "Society",
    title: "Dictation 5", prompt: P.wfd,
    content: { type: "write_from_dictation", sentence: "Volunteers cleaned the riverbank and planted trees along the walking path." },
    explanation: "Simple sentence with two past-tense verbs.",
  },
];
