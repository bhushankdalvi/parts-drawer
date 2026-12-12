"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { categories } from "@/data/modules";

type Props = {
  id: string;
  name: string;
  category: string;
  summary: string;
  confidence: string;
  location: string | null;
  locations: string[]; // locations already in use, offered as suggestions
};

// Shown at the bottom of a module page when the guess was not high confidence.
// The owner can fix the fields, or just say it looks right.
export default function ModuleEditor({
  id,
  name,
  category,
  summary,
  confidence,
  location,
  locations,
}: Props) {
  const router = useRouter();
  const [draft, setDraft] = useState({
    name,
    category,
    summary,
    location: location ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(event: FormEvent, nextConfidence?: "high") {
    event.preventDefault();
    if (!draft.name.trim()) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/modules?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          confidence: nextConfidence ?? confidence,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "the server said no");
      setSaved(true);
      // re-render the page from the database (the editor may disappear if
      // confidence is now high)
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="check-heading"
      className="flex max-w-[560px] flex-col gap-4 border-t border-[var(--line)] pt-8"
    >
      <div>
        <h2 id="check-heading" className="text-[22px] font-normal">
          {confidence === "high" ? "edit this module" : "please check this one"}
        </h2>
        <p className="mt-1 text-lg text-[var(--muted)]">
          {confidence === "high"
            ? "change anything that is wrong - location, category, text."
            : "this was a best guess from the photo. fix anything that is wrong."}
        </p>
      </div>

      <form onSubmit={(e) => save(e)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor={`check-name-${id}`} className="text-base">
            name
          </label>
          <input
            id={`check-name-${id}`}
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={`check-category-${id}`} className="text-base">
            category
          </label>
          <select
            id={`check-category-${id}`}
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
            <option value="unknown">unknown</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={`check-location-${id}`} className="text-base">
            location
          </label>
          <input
            id={`check-location-${id}`}
            list={`locations-${id}`}
            value={draft.location}
            onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            placeholder="drawer 2, box a..."
            className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
          />
          <datalist id={`locations-${id}`}>
            {locations.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={`check-summary-${id}`} className="text-base">
            summary
          </label>
          <textarea
            id={`check-summary-${id}`}
            value={draft.summary}
            onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
            rows={3}
            className="border border-[var(--line)] bg-[var(--background)] px-3 py-2 text-lg"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={busy}
            className="min-h-11 cursor-pointer border border-[var(--foreground)] px-5 py-3 text-lg hover:bg-[var(--foreground)] hover:text-[var(--background)] disabled:cursor-wait disabled:opacity-50"
          >
            {busy ? "saving..." : "save changes"}
          </button>
          {confidence !== "high" && (
            <button
              type="button"
              disabled={busy}
              onClick={(e) => save(e, "high")}
              className="min-h-11 cursor-pointer bg-[var(--foreground)] px-5 py-3 text-lg text-[var(--background)] hover:bg-[var(--accent)] disabled:cursor-wait disabled:opacity-50"
            >
              looks right
            </button>
          )}
        </div>

        {saved && <p className="text-lg">saved.</p>}
        {error && (
          <p role="alert" className="border border-[var(--foreground)] p-3 text-base">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
