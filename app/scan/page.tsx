import type { Metadata } from "next";
import ManualAdd from "@/components/ManualAdd";
import ScanUpload from "@/components/ScanUpload";

export const metadata: Metadata = { title: "scan · Parts Drawer" };

const tips = [
  ["one module", "a single module in the photo, not a pile."],
  ["plain background", "a white desk or a sheet of paper works best."],
  ["good light", "daylight, with no hard shadow across the board."],
  ["show the markings", "get close to the chip and the printed part number - try the back of the board too."],
];

export default function ScanPage() {
  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-[36px] font-light leading-tight sm:text-[44px]">scan a module</h1>
        <p className="mt-2 max-w-[560px] text-lg leading-relaxed text-[var(--muted)]">
          take one clear photo and i will guess what it is. you confirm or correct it,
          then it joins your library.
        </p>
      </div>

      <section aria-labelledby="tips-heading" className="flex flex-col gap-4">
        <h2 id="tips-heading" className="text-[22px] font-normal">
          before you take the photo
        </h2>
        <ul className="flex max-w-[640px] flex-col gap-4">
          {tips.map(([title, body]) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden="true" className="mt-[13px] h-2 w-2 shrink-0 bg-[var(--accent)]" />
              <p className="text-lg leading-relaxed">
                <span className="font-normal">{title}</span>
                <span className="text-[var(--muted)]"> - {body}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <ScanUpload />
      <ManualAdd />
    </div>
  );
}
