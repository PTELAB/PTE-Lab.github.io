// ---------------------------------------------------------------------------
// PTE LAB — Ollama client (100% local AI, zero cost, zero API keys)
// Talks to your own Ollama server at http://localhost:11434
// ---------------------------------------------------------------------------

export interface OllamaModel { name: string; size: number }

const DEFAULT_TIMEOUT = 60_000;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = DEFAULT_TIMEOUT): Promise<Response> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(t);
  }
}

export function ollamaUrl(base: string): string {
  let b = (base || "http://localhost:11434").trim();
  if (!b.startsWith("http")) b = "http://" + b;
  return b.replace(/\/+$/, "");
}

export async function isOllamaReachable(base: string): Promise<boolean> {
  try {
    const r = await fetchWithTimeout(`${ollamaUrl(base)}/api/tags`, { method: "GET" }, 3500);
    return r.ok;
  } catch {
    return false;
  }
}

export async function listOllamaModels(base: string): Promise<OllamaModel[]> {
  try {
    const r = await fetchWithTimeout(`${ollamaUrl(base)}/api/tags`, { method: "GET" }, 4000);
    if (!r.ok) return [];
    const j = await r.json();
    return (j.models || []).map((m: { name: string; size?: number }) => ({ name: m.name, size: m.size ?? 0 }));
  } catch {
    return [];
  }
}

export interface GenerateOpts {
  model: string;
  prompt: string;
  system?: string;
  json?: boolean;
  timeoutMs?: number;
}

export async function ollamaGenerate(base: string, opts: GenerateOpts): Promise<string> {
  const body: Record<string, unknown> = {
    model: opts.model,
    prompt: opts.prompt,
    stream: false,
    options: { temperature: 0.7, num_predict: 2048 },
  };
  if (opts.system) body.system = opts.system;
  if (opts.json) body.format = "json";
  const r = await fetchWithTimeout(`${ollamaUrl(base)}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }, opts.timeoutMs ?? DEFAULT_TIMEOUT);
  if (!r.ok) throw new Error(`Ollama HTTP ${r.status}`);
  const j = await r.json();
  return String(j.response ?? "");
}

export async function ollamaChat(base: string, model: string, messages: { role: string; content: string }[], timeoutMs = 90_000): Promise<string> {
  const r = await fetchWithTimeout(`${ollamaUrl(base)}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, stream: false, options: { temperature: 0.6 } }),
  }, timeoutMs);
  if (!r.ok) throw new Error(`Ollama HTTP ${r.status}`);
  const j = await r.json();
  return String(j.message?.content ?? "");
}

// Extract the first JSON object/array from a model response
export function extractJson(text: string): any {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.search(/[[{]/);
  if (start === -1) throw new Error("No JSON found");
  const openChar = candidate[start];
  const closeChar = openChar === "[" ? "]" : "}";
  let depth = 0, end = -1;
  for (let i = start; i < candidate.length; i++) {
    if (candidate[i] === openChar) depth++;
    else if (candidate[i] === closeChar) { depth--; if (depth === 0) { end = i; break; } }
  }
  const slice = candidate.slice(start, end + 1);
  return JSON.parse(slice);
}
