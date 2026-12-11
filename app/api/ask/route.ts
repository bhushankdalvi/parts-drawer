// POST /api/ask - answers a question about one step of a guide.
//
// Grounding: the guide's own text goes into the prompt, so the answer is about
// this project instead of general chit-chat. The guide stays the truth; the ai
// only explains it (and the UI says the answer can be wrong).
import { getGuide } from "@/data/guides";
import { askGemini } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  // the ai call spends the owner's quota, so visitors can't use it
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) {
    return Response.json({ error: "log in first" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const guide = typeof body?.guideId === "string" ? getGuide(body.guideId) : undefined;
  const stepIndex = Number(body?.stepIndex);
  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (!guide || !question || !Number.isInteger(stepIndex) || !guide.steps[stepIndex]) {
    return Response.json(
      { error: "guideId, stepIndex and question are required" },
      { status: 400 },
    );
  }

  const step = guide.steps[stepIndex];
  const prompt = `You are helping someone build a small electronics project.

Guide: ${guide.title}
Parts: ${guide.parts.map((p) => `${p.letter} ${p.label}`).join("; ")}

Step ${stepIndex + 1}: ${step.title}
Step text: ${step.body}

Their question about this step: ${question}

Answer in plain, short sentences. Stay on this project and this step.
Never invent part numbers or wiring that is not in the step; if you are not sure, say what to check on the board or in the guide.`;

  try {
    const answer = await askGemini([{ type: "text", text: prompt }]);
    return Response.json({ answer });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "the ai call failed" },
      { status: 502 },
    );
  }
}
