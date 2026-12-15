/**
 * Shared server-side AI gateway helper.
 *
 * Supports LOVABLE_API_KEY (Lovable AI Gateway) and GEMINI_API_KEY (Google
 * AI Studio OpenAI-compatible endpoint). Returns `null` when no key is
 * configured so callers can use a deterministic local fallback instead of
 * crashing local development or offline demos.
 */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatCompletionOptions {
  messages: ChatMessage[];
  jsonMode?: boolean;
}

export function hasCloudAiKey(): boolean {
  return Boolean(process.env.LOVABLE_API_KEY || process.env.GEMINI_API_KEY);
}

export async function requestChatCompletion({
  messages,
  jsonMode = false,
}: ChatCompletionOptions): Promise<{ content: string; provider: "lovable" | "gemini" } | null> {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!lovableKey && !geminiKey) return null;

  const endpoint = lovableKey
    ? "https://ai.gateway.lovable.dev/v1/chat/completions"
    : "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  const apiKey = lovableKey ?? geminiKey!;
  const model = lovableKey ? "google/gemini-2.5-flash" : "gemini-2.5-flash";

  const payload: Record<string, unknown> = { model, messages };
  if (jsonMode) payload.response_format = { type: "json_object" };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (res.status === 429) throw new Error("AI is busy right now — please retry in a moment.");
  if (res.status === 402) throw new Error("AI credits exhausted. Please add credits to continue.");
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`AI error ${res.status}: ${body.slice(0, 200)}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    content: json.choices?.[0]?.message?.content?.trim() ?? "",
    provider: lovableKey ? "lovable" : "gemini",
  };
}
