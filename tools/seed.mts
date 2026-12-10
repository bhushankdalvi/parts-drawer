// Pushes the modules in data/modules.ts into the Supabase table.
// Use once to migrate, or to reset the library to the file's contents.
//
// Run from the project folder:
//   set -a; . ./.env.local; set +a
//   node tools/seed.mts
//
// Note: after login was added, writes need an authenticated session. The
// anon key alone is no longer enough - run the inserts in the Supabase SQL
// editor instead, or paste a logged-in access token as SUPABASE_ANON_KEY.
import { modules } from "../data/modules.ts";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;
if (!url || !key) {
  throw new Error("SUPABASE_URL/SUPABASE_ANON_KEY not set - load .env.local first");
}

for (const m of modules) {
  const res = await fetch(`${url}/rest/v1/modules`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal", // upsert by id
    },
    body: JSON.stringify({
      id: m.id,
      name: m.name,
      category: m.category,
      qty: m.qty,
      location: m.location,
      confidence: m.confidence,
      summary: m.summary,
      facts: m.facts,
      seen_on: m.seenOn,
    }),
  });
  if (!res.ok) throw new Error(`${m.id}: ${res.status} ${await res.text()}`);
  console.log(`saved ${m.id}`);
}
console.log(`done: ${modules.length} modules`);
