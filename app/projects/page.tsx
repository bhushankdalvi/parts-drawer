import Link from "next/link";
import { guides } from "@/data/guides";

export const metadata = { title: "projects · Parts Drawer" };

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[40px] font-light leading-tight sm:text-[48px]">projects</h1>
        <p className="mt-2 max-w-[560px] text-lg leading-relaxed text-[var(--muted)]">
          small builds you can make with the parts in your drawer.
        </p>
      </div>

      <ul className="flex flex-col">
        {guides.map((g) => (
          <li key={g.id}>
            <Link
              href={`/projects/${g.id}`}
              className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] py-4 hover:text-[var(--accent)]"
            >
              <span className="text-2xl">{g.title}</span>
              <span className="text-[var(--muted)]">
                {g.difficulty} · {g.steps.length} steps ·{" "}
                {g.tested ? "bench tested" : "not yet bench tested"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
