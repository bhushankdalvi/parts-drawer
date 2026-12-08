// Shows a module's photo with its pixel-art version wiped in on top.
// `mix` is how much of the card (0 to 100, from the left) shows pixel art:
//   0   = all photo
//   100 = all pixel art
// Animating `mix` makes the wipe. On the detail page a slider drives it.

type Props = {
  id: string;
  alt: string;
  mix: number;
  delay?: number; // ms, used to stagger the wipe across cards
  animate?: boolean; // false while a slider is being dragged
  divider?: boolean; // draw the line between photo and pixel art
};

export default function ModuleImage({
  id,
  alt,
  mix,
  delay = 0,
  animate = true,
  divider = false,
}: Props) {
  return (
    <div className="absolute inset-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/modules/${id}.jpg`}
        alt={alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/modules/${id}-pixel.png`}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className={
          "absolute inset-0 h-full w-full object-cover [image-rendering:pixelated] " +
          (animate
            ? "transition-[clip-path] duration-700 ease-in-out motion-reduce:transition-none"
            : "")
        }
        style={{
          clipPath: `inset(0 ${100 - mix}% 0 0)`,
          transitionDelay: animate ? `${delay}ms` : undefined,
        }}
      />
      {divider && mix > 0 && mix < 100 && (
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)]"
          style={{ left: `${mix}%` }}
        />
      )}
    </div>
  );
}
