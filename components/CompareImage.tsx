"use client";

import { useState } from "react";
import ModuleImage from "./ModuleImage";

// Photo and pixel art in one frame. Two dots choose which one - the wipe
// animation moves between them.
export default function CompareImage({
  id,
  src,
  alt,
}: {
  id: string;
  src?: string;
  alt: string;
}) {
  const [mix, setMix] = useState(0);

  const slides = [
    { label: "photo", mix: 0 },
    { label: "pixel art", mix: 100 },
  ];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden bg-[var(--tile)]">
        <ModuleImage id={id} src={src} alt={alt} mix={mix} divider />
      </div>
      <div className="mt-2 flex justify-center gap-2">
        {slides.map((s) => {
          const active = mix === s.mix;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => setMix(s.mix)}
              aria-pressed={active}
              aria-label={`show ${s.label}`}
              className="flex h-11 w-11 items-center justify-center"
            >
              <span
                aria-hidden="true"
                className={
                  "block h-3 w-3 rounded-full transition-colors " +
                  (active ? "bg-[#111]" : "bg-[#c9c9c9] hover:bg-[#767676]")
                }
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
