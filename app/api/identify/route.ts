// POST /api/identify - receives one module photo and returns a guess.
//
// The browser never talks to the AI model. It calls this server route, and
// only this route holds the API key (GEMINI_API_KEY from .env.local).
// That is how the key stays private.
import { categories } from "@/data/modules";
import { askGemini } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";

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

  const image = Buffer.from(await photo.arrayBuffer()).toString("base64");

  let text: string;
  try {
    text = await askGemini([
      { type: "text", text: PROMPT },
      { type: "image", data: image, mime_type: photo.type },
    ]);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "the ai call failed" },
      { status: 502 },
    );
  }

  text = text.replace(/```json|```/g, "").trim();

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
