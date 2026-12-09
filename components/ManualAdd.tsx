"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { categories } from "@/data/modules";

// On the scan page: skip the photo and type the module in yourself.
export default function ManualAdd() {
  const router = useRouter();
  const [draft, setDraft] = useState({
    name: "",
    category: "boards",
    summary: "",
    qty: "1",
    location: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("name", draft.name);
      form.append("category", draft.category);
      form.append("summary", draft.summary);
      form.append("qty", draft.qty);
      form.append("location", draft.location);
      const res = await fetch("/api/modules", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "the server said no");
      router.push(`/modules/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "something went wrong");
      setBusy(false);
    }
  }

  return (
    <details className="max-w-[420px] border-t border-[var(--line)] pt-4">
      <summary className="flex min-h-11 cursor-pointer items-center text-lg">
        or add it manually
      </summary>

      <form onSubmit={save} className="mt-3 flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="manual-name" className="text-base">
            name
          </label>
          <input
            id="manual-name"
            required
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="manual-category" className="text-base">
            category
          </label>
          <select
            id="manual-category"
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

        <div className="flex flex-wrap gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="manual-qty" className="text-base">
              qty
            </label>
            <input
              id="manual-qty"
              type="number"
              min={0}
              value={draft.qty}
              onChange={(e) => setDraft({ ...draft, qty: e.target.value })}
              className="min-h-11 w-24 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <label htmlFor="manual-location" className="text-base">
              location (optional)
            </label>
            <input
              id="manual-location"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              placeholder="drawer 2, box a..."
              className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="manual-summary" className="text-base">
            summary (optional)
          </label>
          <textarea
            id="manual-summary"
            rows={3}
            value={draft.summary}
            onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
            className="border border-[var(--line)] bg-[var(--background)] px-3 py-2 text-lg"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="min-h-11 w-fit cursor-pointer bg-[var(--foreground)] px-5 py-3 text-lg text-[var(--background)] hover:bg-[var(--accent)] disabled:cursor-wait disabled:opacity-50"
        >
          {busy ? "saving..." : "add to library"}
        </button>

        {error && (
          <p role="alert" className="border border-[var(--foreground)] p-3 text-base">
            {error}
          </p>
        )}
      </form>
    </details>
  );
}
