// /api/modules - saves, edits and removes modules in the library.
//
// Every write needs a logged-in owner. This route checks the session first,
// and the database's RLS policies enforce the same rule again - the anon key
// alone can no longer write (defense in depth).
import { categories } from "@/data/modules";
import { createClient } from "@/lib/supabase/server";

// "ESP32 DevKit board" -> "esp32-devkit-board" (used for the id and image names)
function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || "module";
}

// A Supabase client carrying the owner's session, or null for visitors.
async function owner() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ? supabase : null;
}

function loggedOut() {
  return Response.json({ error: "log in first" }, { status: 401 });
}

export async function POST(request: Request) {
  const supabase = await owner();
  if (!supabase) return loggedOut();

  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const categoryRaw = String(form.get("category") ?? "");
  const category = categories.some((c) => c.id === categoryRaw) ? categoryRaw : "unknown";
  const summary = String(form.get("summary") ?? "");
  const photo = form.get("photo");

  if (!name) {
    return Response.json({ error: "a name is required" }, { status: 400 });
  }

  // short random tail so two modules with the same name don't clash
  const id = `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;
  let imageUrl: string | null = null;

  if (photo instanceof File && photo.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      return Response.json(
        { error: "only JPEG, PNG or WEBP photos can be saved (HEIC is not supported)" },
        { status: 400 },
      );
    }
    const { error } = await supabase.storage
      .from("modules")
      .upload(`${id}.jpg`, await photo.arrayBuffer(), { contentType: photo.type });
    if (error) {
      console.error("storage error", error.message);
      return Response.json({ error: `the photo storage said: ${error.message}` }, { status: 502 });
    }
    imageUrl = supabase.storage.from("modules").getPublicUrl(`${id}.jpg`).data.publicUrl;
  }

  const { data, error } = await supabase
    .from("modules")
    .insert({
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
    })
    .select()
    .single();

  if (error) {
    console.error("supabase error", error.message);
    return Response.json({ error: `the library said: ${error.message}` }, { status: 502 });
  }
  return Response.json(data, { status: 201 });
}

// DELETE /api/modules?id=... - removes one module and its stored photo.
export async function DELETE(request: Request) {
  const supabase = await owner();
  if (!supabase) return loggedOut();

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json({ error: "an id is required" }, { status: 400 });
  }

  // Delete the row and get it back, so we know which photo to remove too.
  const { data: row, error } = await supabase
    .from("modules")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    console.error("supabase delete error", error.message);
    return Response.json({ error: `the library said: ${error.message}` }, { status: 502 });
  }
  if (!row) {
    return Response.json({ error: "no module with that id" }, { status: 404 });
  }

  // Best effort: remove the stored photo as well.
  const marker = "/storage/v1/object/public/modules/";
  const imageUrl: string | null = row.image_url;
  if (imageUrl?.includes(marker)) {
    const { error: removeError } = await supabase.storage
      .from("modules")
      .remove([imageUrl.split(marker)[1]]);
    if (removeError) console.error("storage delete failed", removeError.message);
  }

  return Response.json({ removed: row.id });
}

// PATCH /api/modules?id=... - edits one module (name, category, summary, confidence).
export async function PATCH(request: Request) {
  const supabase = await owner();
  if (!supabase) return loggedOut();

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json({ error: "an id is required" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const patch: Record<string, unknown> = {};
  if (typeof body?.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if (categories.some((c) => c.id === body?.category) || body?.category === "unknown") {
    patch.category = body.category;
  }
  if (typeof body?.summary === "string") patch.summary = body.summary;
  if (typeof body?.location === "string") patch.location = body.location.trim() || null;
  if (body?.confidence === "high" || body?.confidence === "check") {
    patch.confidence = body.confidence;
  }

  if (Object.keys(patch).length === 0) {
    return Response.json({ error: "nothing to change" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("modules")
    .update(patch)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    console.error("supabase edit error", error.message);
    return Response.json({ error: `the library said: ${error.message}` }, { status: 502 });
  }
  if (!data) {
    return Response.json({ error: "no module with that id" }, { status: 404 });
  }
  return Response.json(data);
}
