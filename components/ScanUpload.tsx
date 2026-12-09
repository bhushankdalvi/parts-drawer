"use client";

import { useState, type ChangeEvent } from "react";

type Guess = {
  name: string;
  category: string;
  confidence: string;
  summary?: string;
};

// Interactive piece of the scan page: pick a photo, send it to the server,
// show the guess that comes back. Client component: it has state and events.
export default function ScanUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    if (!picked) return;

    // A picked file only lives in the browser, so we make a temporary
    // local URL for <img>. Free the old one so memory is not wasted.
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setGuess(null);
    setError(null);
  }

  async function identify() {
    if (!file) return;
    setBusy(true);
    setGuess(null);
    setError(null);
    try {
      const form = new FormData();
      form.append("photo", file);
      const res = await fetch("/api/identify", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "the server said no");
      setGuess(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-fit">
        <input
          id="photo"
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="peer sr-only"
        />
        <label
          htmlFor="photo"
          className="inline-flex min-h-11 cursor-pointer items-center bg-[#111] px-5 py-3 text-lg text-white hover:bg-[var(--accent)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-[#111]"
        >
          {preview ? "choose another photo" : "choose a photo"}
        </label>
      </div>

      {preview ? (
        <figure className="flex max-w-[420px] flex-col gap-2">
          <img
            src={preview}
            alt={file ? `the photo you picked: ${file.name}` : "the photo you picked"}
            className="w-full border border-[#dddddd]"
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
          className="min-h-11 w-fit cursor-pointer border border-[#111] px-5 py-3 text-lg hover:bg-[#111] hover:text-white disabled:cursor-wait disabled:opacity-50"
        >
          {busy ? "looking at it..." : "identify this module"}
        </button>
      )}

      {guess && (
        <div className="flex max-w-[420px] flex-col gap-2 border border-[#dddddd] bg-[var(--tile)] p-4">
          <p className="text-xl">{guess.name}</p>
          <p className="text-base text-[var(--muted)]">
            {guess.category} · confidence: {guess.confidence}
          </p>
          {guess.summary && <p className="text-base leading-relaxed">{guess.summary}</p>}
          <p className="text-base text-[var(--muted)]">ai guess - please check it.</p>
        </div>
      )}

      {error && (
        <p role="alert" className="max-w-[420px] border border-[#111] p-4 text-base">
          {error}
        </p>
      )}
    </div>
  );
}
