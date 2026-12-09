"use client";

import { useState } from "react";
import ModuleImage from "./ModuleImage";

// Photo and pixel art in one frame, with a slider to drag between them.
export default function CompareImage({
  id,
  src,
  alt,
}: {
  id: string;
  src?: string;
  alt: string;
}) {
  const [mix, setMix] = useState(50);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden bg-[var(--tile)]">
        <ModuleImage id={id} src={src} alt={alt} mix={mix} animate={false} divider />
      </div>
      <div className="mt-4 flex items-center gap-4 text-lg">
        <span aria-hidden="true">photo</span>
        <input
          type="range"
          min={0}
          max={100}
          value={mix}
          onChange={(e) => setMix(Number(e.target.value))}
          aria-label="Slide between photo and pixel art"
          className="compare-range flex-1"
        />
        <span aria-hidden="true">pixel</span>
      </div>
    </div>
  );
}
