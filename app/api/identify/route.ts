// POST /api/identify - receives one module photo and returns a guess.
//
// The browser never talks to the AI model. It calls this server route, and
// only this route holds the API key (GEMINI_API_KEY from .env.local).
// That is how the key stays private.
import { categories } from "@/data/modules";
import { createClient } from "@/lib/supabase/server";

// The model to ask. If your key says this model is not available,
// try "gemini-3.6-flash" or "gemini-4-hydrogen" here.
const MODEL = "gemini-3.5-flash-lite";

const PROMPT = `You are identifying a single electronics module from a photo.
Look at the board, its chips and any printed markings.
Reply with JSON only, no markdown, in exactly this shape:
{
  "name": "short name of the module, like 'ESP32 DevKit board'",
  "category": one of [${categories.map((c) => `"${c.id}"`).join(", ")}],
  "confidence": "high" | "medium" | "low",
  "summary": "one or two plain sentences on what the module does"
}
If you cannot tell, use category "unknown", confidence "low", and say what is unclear.
Never invent quantities or where it is stored.`;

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

export async function POST(request: Request) {
  // the ai call spends the owner's quota, so visitors can't use it
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) {
    return Response.json({ error: "log in first" }, { status: 401 });
  }

  const form = await request.formData();
  const photo = form.get("photo");

  if (!(photo instanceof File)) {
    return Response.json({ error: "no photo received" }, { status: 400 });
  }
  if (!photo.type.startsWith("image/")) {
    return Response.json({ error: "that file is not an image" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "GEMINI_API_KEY is missing - add it to .env.local and restart the server" },
      { status: 500 },
    );
  }

  const image = Buffer.from(await photo.arrayBuffer()).toString("base64");

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: {
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
      "Api-Revision": "2026-05-20",
    },
    body: JSON.stringify({
      model: MODEL,
      store: false,
      input: [
        { type: "text", text: PROMPT },
        { type: "image", data: image, mime_type: photo.type },
      ],
    }),
  });

  if (!res.ok) {
    // Keep the details in the server log, show the owner a short message.
    console.error("gemini error", res.status, await res.text());
    return Response.json({ error: `the ai service said ${res.status}` }, { status: 502 });
  }

  const reply = (await res.json()) as GeminiReply;
  const text = lastText(reply).replace(/```json|```/g, "").trim();

  try {
    const guess = JSON.parse(text);
    const category = categories.some((c) => c.id === guess.category) ? guess.category : "unknown";
    const confidence = ["high", "medium", "low"].includes(guess.confidence)
      ? guess.confidence
      : "low";
    return Response.json({
      name: String(guess.name ?? "unknown module"),
      category,
      confidence,
      summary: String(guess.summary ?? ""),
    });
  } catch {
    // The model answered in prose instead of JSON - still show something honest.
    return Response.json({
      name: "unknown module",
      category: "unknown",
      confidence: "low",
      summary: text.slice(0, 300),
    });
  }
}
