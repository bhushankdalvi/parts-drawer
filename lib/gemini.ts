// One small helper for talking to Gemini from the server.
// The model name lives here once: if it is not on your key, change it here.
const MODEL = "gemini-3.5-flash-lite";

type Part =
  | { type: "text"; text: string }
  | { type: "image"; data: string; mime_type: string };

type GeminiText = { type?: string; text?: string };
type GeminiStep = { content?: GeminiText[] };
type GeminiReply = { output_text?: string; steps?: GeminiStep[] };

// The REST reply nests text inside steps; walk backwards for the last text.
function lastText(reply: GeminiReply): string {
  if (reply.output_text) return reply.output_text;
  const steps = reply.steps ?? [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const content = steps[i].content ?? [];
    for (let j = content.length - 1; j >= 0; j--) {
      const text = content[j].text;
      if (text) return text;
    }
  }
  return "";
}

export async function askGemini(parts: Part[]): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing - add it to .env.local and restart the server");
  }

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: {
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
      "Api-Revision": "2026-05-20",
    },
    body: JSON.stringify({ model: MODEL, store: false, input: parts }),
  });

  if (!res.ok) {
    console.error("gemini error", res.status, await res.text());
    throw new Error(`the ai service said ${res.status}`);
  }

  return lastText(await res.json());
}
