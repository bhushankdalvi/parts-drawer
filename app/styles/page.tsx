// A side-by-side look at card style options: the real pixel-art asset
// (made by tools/make_sprites.py) versus css-only effects on the photo.
// Pick what you like here, then we wire the winner into the library.

const styles = [
  { id: "photo", label: "photo", note: "the plain original" },
  { id: "sprite", label: "sprite (real asset)", note: "80x80 pixel art, one png per module" },
  { id: "dither", label: "dither", note: "1-bit dots - datasheet print look" },
  { id: "halftone", label: "halftone", note: "print dots, like a zine" },
  { id: "duotone", label: "duotone", note: "grey mapped onto the accent orange" },
  { id: "thermal", label: "thermal", note: "heat-camera rainbow" },
  { id: "blueprint", label: "blueprint", note: "white drawing on blue" },
];

export default function StylesPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[40px] font-light leading-tight sm:text-[48px]">style lab</h1>
        <p className="mt-2 max-w-[560px] text-lg text-[var(--muted)]">
          the same ESP32 photo in every option. all but the sprite are pure css - no extra
          files, they work on any module instantly.
        </p>
      </div>

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6">
        {styles.map((s) => (
          <li key={s.id} className="flex flex-col gap-2">
            <div className={`effect effect-${s.id} aspect-square`}>
              <img
                src={
                  s.id === "sprite"
                    ? "/modules/esp32-devkit-pixel.png"
                    : "/modules/esp32-devkit.jpg"
                }
                alt={`ESP32 DevKit board in the ${s.label} style`}
                className={s.id === "sprite" ? "[image-rendering:pixelated]" : undefined}
              />
            </div>
            <p className="text-xl">{s.label}</p>
            <p className="text-base text-[var(--muted)]">{s.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
