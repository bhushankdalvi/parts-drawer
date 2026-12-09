// Server-side access to the module library in Supabase.
// Pages call these; they never see raw database rows.
import { cache } from "react";
import type { Category, Confidence, Module } from "@/data/modules";

type Row = {
  id: string;
  name: string;
  category: string;
  qty: number;
  location: string | null;
  confidence: string;
  summary: string | null;
  facts: string[] | null;
  seen_on: string | null;
  image_url: string | null;
};

function toModule(row: Row): Module {
  return {
    id: row.id,
    name: row.name,
    // categories are checked when saving; an odd value just falls back to its id
    category: row.category as Category,
    qty: row.qty,
    location: row.location,
    confidence: (row.confidence === "high" ? "high" : "check") as Confidence,
    summary: row.summary ?? "",
    facts: row.facts ?? [],
    seenOn: row.seen_on ?? "",
    imageUrl: row.image_url ?? `/modules/${row.id}.jpg`,
  };
}

async function query(path: string): Promise<Row[]> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL or SUPABASE_ANON_KEY is missing - check .env.local");
  }

  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) {
    throw new Error(`the library said ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

// cache() shares one result between places that ask in the same request
// (for example a page and its generateMetadata).
export const getModules = cache(async (): Promise<Module[]> => {
  const rows = await query("modules?select=*&order=created_at.asc");
  return rows.map(toModule);
});

export const getModule = cache(async (id: string): Promise<Module | undefined> => {
  const rows = await query(`modules?id=eq.${encodeURIComponent(id)}&select=*`);
  return rows[0] ? toModule(rows[0]) : undefined;
});
