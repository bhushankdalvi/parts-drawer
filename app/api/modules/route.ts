// POST /api/modules - saves one confirmed module to the library (Supabase).
//
// The browser sends JSON: { name, category, confidence?, summary? }.
// Only this server route holds the Supabase key, same idea as /api/identify.
import { categories } from "@/data/modules";

// "ESP32 DevKit board" -> "esp32-devkit-board" (used for the id and image names)
function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || "module";
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const category = categories.some((c) => c.id === body?.category)
    ? (body.category as string)
    : "unknown";

  if (!name) {
    return Response.json({ error: "a name is required" }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    return Response.json(
      { error: "SUPABASE_URL or SUPABASE_ANON_KEY is missing - check .env.local" },
      { status: 500 },
    );
  }

  const row = {
    // short random tail so two modules with the same name don't clash
    id: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    category,
    qty: 1,
    location: null,
    // our modules use "high" or "check"; the ai says high/medium/low
    confidence: body?.confidence === "high" ? "high" : "check",
    summary: typeof body?.summary === "string" ? body.summary : null,
  };

  const res = await fetch(`${url}/rest/v1/modules`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation", // ask for the saved row back
    },
    body: JSON.stringify(row),
  });

  if (!res.ok) {
    console.error("supabase error", res.status, await res.text());
    return Response.json({ error: `the library said ${res.status}` }, { status: 502 });
  }

  const saved = (await res.json())[0];
  return Response.json(saved, { status: 201 });
}
