import OpenAI from "openai";

let client: OpenAI | null = null;

/**
 * Required by spec: every LLM call in this app MUST target this exact model.
 * NOTE: "gpt-5.6-luna" is not a published OpenAI (or any other vendor) model
 * as of this writing — calling the public OpenAI API with this string will
 * fail with a 404 "model not found" error. If your environment provides a
 * custom/internal OpenAI-compatible gateway that serves a model under this
 * name, point OPENAI_BASE_URL at it.
 */
export const REQUIRED_MODEL = "gpt-5.6-luna";

/**
 * ESCAPE HATCH. Set OPENAI_MODEL_OVERRIDE (locally in .env.local, or in the
 * Vercel project's env vars) to a real model (e.g. "gpt-4o-mini") to actually
 * exercise the AI features, since REQUIRED_MODEL isn't a real callable model.
 * Off by default everywhere — only takes effect where this var is explicitly
 * set — and always logs a console warning when it kicks in so it's never a
 * silent surprise, including in deployed environments.
 */
function resolveModel(): string {
  const override = process.env.OPENAI_MODEL_OVERRIDE;
  if (override) {
    console.warn(
      `[llm] OPENAI_MODEL_OVERRIDE active — calling "${override}" instead of the required "${REQUIRED_MODEL}".`
    );
    return override;
  }
  return REQUIRED_MODEL;
}

export function getLlmClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY가 설정되지 않았습니다. .env.local 파일에 키를 추가해주세요."
      );
    }
    client = new OpenAI({
      apiKey,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
    });
  }
  return client;
}

/**
 * Extract the first top-level JSON object/array found in a text blob.
 * Used as a fallback for gateways that don't honor response_format.
 */
export function extractJson<T>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.search(/[[{]/);
  const end = Math.max(candidate.lastIndexOf("}"), candidate.lastIndexOf("]"));
  const slice = start >= 0 && end >= 0 ? candidate.slice(start, end + 1) : candidate;
  return JSON.parse(slice) as T;
}

/**
 * Thin wrapper around chat.completions.create that always pins the model to
 * REQUIRED_MODEL and asks for JSON-mode output, then parses the result.
 */
export async function completeJson<T>(system: string, userContent: string): Promise<T> {
  const llm = getLlmClient();
  const completion = await llm.chat.completions.create({
    model: resolveModel(),
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: userContent },
    ],
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) {
    throw new Error("LLM 응답에서 텍스트를 찾을 수 없습니다.");
  }
  return extractJson<T>(text);
}
