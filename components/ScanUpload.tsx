"use client";

import { useState, type ChangeEvent } from "react";

// Interactive piece of the scan page: pick a photo and show it.
// It is a client component because it keeps state and reacts to events.
export default function ScanUpload() {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    // A picked file only lives in the browser, so we make a temporary
    // local URL for <img>. Free the old one so memory is not wasted.
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setFileName(file.name);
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
            alt={`the photo you picked: ${fileName}`}
            className="w-full border border-[#dddddd]"
          />
          <figcaption className="text-base text-[var(--muted)]">{fileName}</figcaption>
        </figure>
      ) : (
        <p className="text-base text-[var(--muted)]">
          next: the photo goes to an ai model that suggests the module name.
        </p>
      )}
    </div>
  );
}
