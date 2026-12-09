"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { categories } from "@/data/modules";

type Guess = {
  name: string;
  category: string;
  confidence: string;
  summary?: string;
};

type Draft = { name: string; category: string };
type Kept = Draft & { confidence?: string; summary?: string };

// Interactive piece of the scan page: pick a photo, send it to the server,
// check the guess that comes back. Client component: it has state and events.
export default function ScanUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [kept, setKept] = useState<Kept | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    if (!picked) return;

    // HEIC (the iPhone default) cannot be shown in this browser. Ask for JPEG.
    if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type)) {
      setError("this photo format cannot be shown here - export it as JPEG first (Finder: right-click → Convert Image)");
      event.target.value = "";
      return;
    }

    // A picked file only lives in the browser, so we make a temporary
    // local URL for <img>. Free the old one so memory is not wasted.
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setGuess(null);
    setDraft(null);
    setKept(null);
    setSavedId(null);
    setError(null);
  }

  async function identify() {
    if (!file) return;
    setBusy(true);
    setGuess(null);
    setDraft(null);
    setKept(null);
    setSavedId(null);
    setError(null);
    try {
      const form = new FormData();
      form.append("photo", file);
      const res = await fetch("/api/identify", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "the server said no");
      setGuess(data);
      // Start the editable draft from the AI's answer; the owner can fix it.
      setDraft({ name: data.name, category: data.category });
    } catch (err) {
      setError(err instanceof Error ? err.message : "something went wrong");
    } finally {
      setBusy(false);
    }
  }

  function keep(event: FormEvent) {
    event.preventDefault();
    if (!draft || !draft.name.trim()) return;
    // carry the ai's confidence and summary along with the corrected fields
    setKept({
      name: draft.name.trim(),
      category: draft.category,
      confidence: guess?.confidence,
      summary: guess?.summary,
    });
    setGuess(null);
    setDraft(null);
  }

  async function save() {
    if (!kept) return;
    setSaving(true);
    setError(null);
    try {
      const form = new FormData();
      if (file) form.append("photo", file);
      form.append("name", kept.name);
      form.append("category", kept.category);
      form.append("confidence", kept.confidence ?? "");
      form.append("summary", kept.summary ?? "");
      // no Content-Type header: the browser adds the multipart boundary itself
      const res = await fetch("/api/modules", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "the server said no");
      setSavedId(data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "something went wrong");
    } finally {
      setSaving(false);
    }
  }

  const keptCategory = kept
    ? (categories.find((c) => c.id === kept.category)?.label ?? kept.category)
    : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-fit">
        <input
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="peer sr-only"
        />
        <label
          htmlFor="photo"
          className="inline-flex min-h-11 cursor-pointer items-center bg-[var(--foreground)] px-5 py-3 text-lg text-[var(--background)] hover:bg-[var(--accent)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-[var(--foreground)]"
        >
          {preview ? "choose another photo" : "choose a photo"}
        </label>
      </div>

      {preview ? (
        <figure className="flex max-w-[420px] flex-col gap-2">
          <img
            src={preview}
            alt={file ? `the photo you picked: ${file.name}` : "the photo you picked"}
            className="w-full border border-[var(--line)]"
          />
          <figcaption className="text-base text-[var(--muted)]">{file?.name}</figcaption>
        </figure>
      ) : (
        <p className="text-base text-[var(--muted)]">
          next: the photo goes to an ai model that suggests the module name.
        </p>
      )}

      {file && (
        <button
          type="button"
          onClick={identify}
          disabled={busy}
          className="min-h-11 w-fit cursor-pointer border border-[var(--foreground)] px-5 py-3 text-lg hover:bg-[var(--foreground)] hover:text-[var(--background)] disabled:cursor-wait disabled:opacity-50"
        >
          {busy ? "looking at it..." : "identify this module"}
        </button>
      )}

      {guess && draft && (
        <form
          onSubmit={keep}
          className="flex max-w-[420px] flex-col gap-3 border border-[var(--line)] bg-[var(--tile)] p-4"
        >
          <p className="text-base text-[var(--muted)]">
            ai guess · confidence: {guess.confidence} - please check it.
          </p>

          <div className="flex flex-col gap-1">
            <label htmlFor="guess-name" className="text-base">
              name
            </label>
            <input
              id="guess-name"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="guess-category" className="text-base">
              category
            </label>
            <select
              id="guess-category"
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

          {guess.summary && (
            <p className="text-base leading-relaxed text-[var(--muted)]">{guess.summary}</p>
          )}

          <button
            type="submit"
            className="min-h-11 w-fit cursor-pointer border border-[var(--foreground)] px-5 py-3 text-lg hover:bg-[var(--foreground)] hover:text-[var(--background)]"
          >
            keep this
          </button>
        </form>
      )}

      {kept && (
        <div className="flex max-w-[420px] flex-col gap-2 border border-[var(--foreground)] p-4">
          <p className="text-xl">{kept.name}</p>
          <p className="text-base text-[var(--muted)]">{keptCategory}</p>
          {savedId ? (
            <p className="text-base">saved to the library as {savedId}.</p>
          ) : (
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="min-h-11 w-fit cursor-pointer bg-[var(--foreground)] px-5 py-3 text-lg text-[var(--background)] hover:bg-[var(--accent)] disabled:cursor-wait disabled:opacity-50"
            >
              {saving ? "saving..." : "save to library"}
            </button>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="max-w-[420px] border border-[var(--foreground)] p-4 text-base">
          {error}
        </p>
      )}
    </div>
  );
}
