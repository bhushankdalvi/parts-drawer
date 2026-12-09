// POST /api/modules - saves one confirmed module: photo to storage, row to the table.
//
// The browser sends FormData: photo (file), name, category, confidence?, summary?.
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
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const categoryRaw = String(form.get("category") ?? "");
  const category = categories.some((c) => c.id === categoryRaw) ? categoryRaw : "unknown";
  const summary = String(form.get("summary") ?? "");
  const photo = form.get("photo");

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

  // short random tail so two modules with the same name don't clash
  const id = `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;
  let imageUrl: string | null = null;

  if (photo instanceof File && !["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
    return Response.json(
      { error: "only JPEG, PNG or WEBP photos can be saved (HEIC is not supported)" },
      { status: 400 },
    );
  }

  if (photo instanceof File && photo.type.startsWith("image/")) {
    const upload = await fetch(`${url}/storage/v1/object/modules/${id}.jpg`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": photo.type,
      },
      body: await photo.arrayBuffer(),
    });
    if (!upload.ok) {
      console.error("storage error", upload.status, await upload.text());
      return Response.json({ error: `the photo storage said ${upload.status}` }, { status: 502 });
    }
    imageUrl = `${url}/storage/v1/object/public/modules/${id}.jpg`;
  }

  const row = {
    id,
    name,
    category,
    qty:
      Number.isInteger(Number(form.get("qty"))) && Number(form.get("qty")) >= 0
        ? Number(form.get("qty"))
        : 1,
    location: String(form.get("location") ?? "").trim() || null,
    // our modules use "high" or "check"; the ai says high/medium/low
    confidence: form.get("confidence") === "high" ? "high" : "check",
    summary: summary || null,
    image_url: imageUrl,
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

// DELETE /api/modules?id=... - removes one module and its stored photo.
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json({ error: "an id is required" }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    return Response.json(
      { error: "SUPABASE_URL or SUPABASE_ANON_KEY is missing - check .env.local" },
      { status: 500 },
    );
  }

  // Delete the row and get it back, so we know which photo to remove too.
  const res = await fetch(`${url}/rest/v1/modules?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=representation",
    },
  });
  if (!res.ok) {
    console.error("supabase delete error", res.status, await res.text());
    return Response.json({ error: `the library said ${res.status}` }, { status: 502 });
  }
  const rows = await res.json();
  if (!rows[0]) {
    return Response.json({ error: "no module with that id" }, { status: 404 });
  }

  // Best effort: remove the stored photo as well.
  const imageUrl: string | null = rows[0].image_url;
  const marker = "/storage/v1/object/public/modules/";
  if (imageUrl?.includes(marker)) {
    const name = imageUrl.split(marker)[1];
    const del = await fetch(`${url}/storage/v1/object/modules/${name}`, {
      method: "DELETE",
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!del.ok) console.error("storage delete failed", del.status, await del.text());
  }

  return Response.json({ removed: rows[0].id });
}

// PATCH /api/modules?id=... - edits one module (name, category, summary, confidence).
export async function PATCH(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json({ error: "an id is required" }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    return Response.json(
      { error: "SUPABASE_URL or SUPABASE_ANON_KEY is missing - check .env.local" },
      { status: 500 },
    );
  }

  const body = await request.json().catch(() => null);
  const patch: Record<string, unknown> = {};
  if (typeof body?.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if (categories.some((c) => c.id === body?.category) || body?.category === "unknown") {
    patch.category = body.category;
  }
  if (typeof body?.summary === "string") patch.summary = body.summary;
  if (body?.confidence === "high" || body?.confidence === "check") {
    patch.confidence = body.confidence;
  }

  if (Object.keys(patch).length === 0) {
    return Response.json({ error: "nothing to change" }, { status: 400 });
  }

  const res = await fetch(`${url}/rest/v1/modules?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(patch),
  });
  if (!res.ok) {
    console.error("supabase edit error", res.status, await res.text());
    return Response.json({ error: `the library said ${res.status}` }, { status: 502 });
  }
  const rows = await res.json();
  if (!rows[0]) {
    // Nothing was updated: either the id is wrong or RLS blocked the update.
    const check = await fetch(`${url}/rest/v1/modules?id=eq.${encodeURIComponent(id)}&select=id`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    const found = await check.json();
    if (found[0]) {
      return Response.json(
        { error: "editing is blocked - is the update policy in place? run supabase/schema.sql" },
        { status: 403 },
      );
    }
    return Response.json({ error: "no module with that id" }, { status: 404 });
  }
  return Response.json(rows[0]);
}
