"use client";

// A sliding switch between "photo" and "pixel" card styles.
export default function StyleSwitch({
  pixel,
  onChange,
}: {
  pixel: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pixel}
      aria-label="Card style: photo or pixel art"
      onClick={() => onChange(!pixel)}
      className="relative grid h-12 w-[184px] grid-cols-2 items-center rounded-full bg-[#f4f4f4] p-1 text-lg"
    >
      <span
        aria-hidden="true"
        className="absolute left-1 top-1 h-10 w-[calc(50%-4px)] rounded-full bg-[#111] transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: pixel ? "translateX(100%)" : "translateX(0)" }}
      />
      <span
        className={
          "relative z-10 text-center transition-colors duration-300 " +
          (pixel ? "text-[#111]" : "text-white")
        }
      >
        photo
      </span>
      <span
        className={
          "relative z-10 text-center transition-colors duration-300 " +
          (pixel ? "text-white" : "text-[#111]")
        }
      >
        pixel
      </span>
    </button>
  );
}
