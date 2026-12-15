import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildPlanPrompt } from "@/lib/prompt";
import type { GeneratedPlan, Priority } from "@/lib/types";

const GEMINI_DEFAULT_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
];
const GEMINI_DEPRECATED_PREFIXES = ["gemini-1.5-", "gemini-2.0-", "gemini-2.5-"];

const GROQ_DEFAULT_MODELS = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
const OPENROUTER_DEFAULT_MODELS = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "openrouter/free",
];

const PER_MODEL_TIMEOUT_MS = 12_000;

const PLACEHOLDER_KEYS = new Set([
  "YOUR_GEMINI_KEY_HERE",
  "paste-your-gemini-key-here",
  "paste-your-groq-key-here",
  "paste-your-openrouter-key-here",
]);

export class PlanQuotaError extends Error {
  retryAfterSec: number;

  constructor(message: string, retryAfterSec: number) {
    super(message);
    this.name = "PlanQuotaError";
    this.retryAfterSec = retryAfterSec;
  }
}

function getConfiguredKey(name: string): string | null {
  const value = process.env[name]?.trim();
  if (!value || PLACEHOLDER_KEYS.has(value)) return null;
  return value;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function geminiModelCandidates() {
  const configured = process.env.GEMINI_MODEL?.trim();
  const useConfigured =
    configured && !GEMINI_DEPRECATED_PREFIXES.some((prefix) => configured.startsWith(prefix));
  const list = useConfigured ? [configured, ...GEMINI_DEFAULT_MODELS] : GEMINI_DEFAULT_MODELS;
  return [...new Set(list.filter(Boolean))];
}

function clampInt(value: unknown, min: number, max: number) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function normalizePlan(raw: unknown): GeneratedPlan {
  const data = (raw ?? {}) as Record<string, unknown>;
  const rawSteps = Array.isArray(data.steps) ? data.steps : [];

  const steps = rawSteps
    .slice(0, 10)
    .map((s, i) => {
      const step = (s ?? {}) as Record<string, unknown>;
      const priority = String(step.priority ?? "medium").toLowerCase();
      return {
        title: String(step.title ?? step.name ?? `Step ${i + 1}`).slice(0, 120),
        how: String(step.how ?? step.description ?? step.action ?? "").slice(0, 500),
        when: String(step.when ?? step.time ?? "").slice(0, 160),
        duration: clampInt(step.duration ?? step.minutes ?? 20, 5, 600),
        priority: (["high", "medium", "low"].includes(priority)
          ? priority
          : "medium") as Priority,
      };
    })
    .filter((s) => s.title.trim().length > 0);

  return {
    title: String(data.title ?? "Your plan").slice(0, 120),
    summary: String(data.summary ?? "").slice(0, 400),
    focus: String(data.focus ?? "").slice(0, 300),
    totalMinutes: clampInt(data.totalMinutes ?? 0, 0, 60 * 24 * 7),
    steps,
  };
}

function parsePlanJson(rawText: string): GeneratedPlan {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/, "");
  const parsed = JSON.parse(cleaned) as unknown;
  const plan = normalizePlan(parsed);
  if (plan.steps.length === 0) {
    throw new Error("AI returned an empty plan");
  }
  return plan;
}

function extractRetrySeconds(message: string): number {
  const retryMatch = message.match(/retry in ([\d.]+)s/i);
  return retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 60;
}

async function tryGemini(
  apiKey: string,
  prompt: string,
): Promise<{ plan?: GeneratedPlan; quotaError?: PlanQuotaError; lastError?: unknown }> {
  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: unknown;
  let quotaError: PlanQuotaError | undefined;

  for (const model of geminiModelCandidates()) {
    try {
      const generativeModel = genAI.getGenerativeModel({
        model,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.6,
          maxOutputTokens: 4096,
        },
      });

      const result = await withTimeout(
        generativeModel.generateContent(prompt),
        PER_MODEL_TIMEOUT_MS,
        model,
      );
      return { plan: parsePlanJson(result.response.text()) };
    } catch (err) {
      lastError = err;
      const message = (err as Error).message ?? "";
      if (/429|quota exceeded|Too Many Requests/i.test(message)) {
        quotaError ??= new PlanQuotaError(
          "AI quota is temporarily exhausted.",
          extractRetrySeconds(message),
        );
        console.warn(`[gemini] model "${model}" hit quota; trying next fallback`);
        continue;
      }
      console.warn(`[gemini] model "${model}" failed: ${message}`);
    }
  }

  return { quotaError, lastError };
}

async function tryOpenAICompatible(opts: {
  provider: "groq" | "openrouter";
  endpoint: string;
  apiKey: string;
  models: string[];
  prompt: string;
  extraHeaders?: Record<string, string>;
}): Promise<{ plan?: GeneratedPlan; quotaError?: PlanQuotaError; lastError?: unknown }> {
  let lastError: unknown;
  let quotaError: PlanQuotaError | undefined;

  for (const model of opts.models) {
    try {
      const res = await withTimeout(
        fetch(opts.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${opts.apiKey}`,
            ...opts.extraHeaders,
          },
          body: JSON.stringify({
            model,
            temperature: 0.6,
            max_tokens: 4096,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: "You output only valid JSON matching the requested schema.",
              },
              { role: "user", content: opts.prompt },
            ],
          }),
        }),
        PER_MODEL_TIMEOUT_MS,
        `${opts.provider}:${model}`,
      );

      if (res.status === 429) {
        const retryHeader = Number(res.headers.get("retry-after"));
        quotaError ??= new PlanQuotaError(
          "AI quota is temporarily exhausted.",
          Number.isFinite(retryHeader) && retryHeader > 0 ? Math.ceil(retryHeader) : 60,
        );
        console.warn(`[${opts.provider}] model "${model}" hit rate limit (429)`);
        continue;
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(`${opts.provider} HTTP ${res.status}: ${errText.slice(0, 200)}`);
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error(`${opts.provider} returned empty content`);
      }

      return { plan: parsePlanJson(content) };
    } catch (err) {
      lastError = err;
      const message = (err as Error).message ?? "";
      console.warn(`[${opts.provider}] model "${model}" failed: ${message}`);
    }
  }

  return { quotaError, lastError };
}

export async function generatePlan(task: string, deadline?: string): Promise<GeneratedPlan> {
  const geminiKey = getConfiguredKey("GEMINI_API_KEY");
  const groqKey = getConfiguredKey("GROQ_API_KEY");
  const openrouterKey = getConfiguredKey("OPENROUTER_API_KEY");

  if (!geminiKey && !groqKey && !openrouterKey) {
    throw new Error(
      "AI API key is not configured. Add GEMINI_API_KEY, GROQ_API_KEY, or OPENROUTER_API_KEY.",
    );
  }

  const prompt = buildPlanPrompt(task, deadline);
  let quotaError: PlanQuotaError | undefined;
  let lastError: unknown;

  if (geminiKey) {
    const res = await tryGemini(geminiKey, prompt);
    if (res.plan) return res.plan;
    quotaError ??= res.quotaError;
    lastError ??= res.lastError;
  }

  if (groqKey) {
    const configuredGroq = process.env.GROQ_MODEL?.trim();
    const models = [...new Set([configuredGroq, ...GROQ_DEFAULT_MODELS].filter(Boolean) as string[])];
    const res = await tryOpenAICompatible({
      provider: "groq",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: groqKey,
      models,
      prompt,
    });
    if (res.plan) return res.plan;
    quotaError ??= res.quotaError;
    lastError ??= res.lastError;
  }

  if (openrouterKey) {
    const configuredOr = process.env.OPENROUTER_MODEL?.trim();
    const models = [...new Set([configuredOr, ...OPENROUTER_DEFAULT_MODELS].filter(Boolean) as string[])];
    const res = await tryOpenAICompatible({
      provider: "openrouter",
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: openrouterKey,
      models,
      prompt,
      extraHeaders: {
        "X-Title": "Coron",
      },
    });
    if (res.plan) return res.plan;
    quotaError ??= res.quotaError;
    lastError ??= res.lastError;
  }

  if (quotaError) throw quotaError;

  throw lastError instanceof Error
    ? lastError
    : new Error("Plan generation failed. Check your AI API keys.");
}
