import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AskStep from "@/components/AskStep";
import { getGuide, type GuidePart } from "@/data/guides";
import { getModules } from "@/lib/modules";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const g = getGuide(id);
  return { title: g ? `${g.title} · Parts Drawer` : "Not found · Parts Drawer" };
}

export default function GuidePage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">loading guide...</p>}>
      <GuideDetail params={params} />
    </Suspense>
  );
}

async function GuideDetail({ params }: Props) {
  const { id } = await params;
  const g = getGuide(id);
  if (!g) notFound();

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/projects"
        className="inline-flex min-h-11 items-center text-xl hover:text-[var(--accent)]"
      >
        ← projects
      </Link>

      <div>
        <h1 className="text-[36px] font-light leading-tight sm:text-[44px]">{g.title}</h1>
        <p className="mt-2 text-lg text-[var(--muted)]">
          {g.difficulty} · {g.tested ? "bench tested" : "sample guide, not yet bench tested"}
        </p>
        <p className="mt-2 max-w-[560px] text-lg leading-relaxed">{g.summary}</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <aside className="flex h-fit flex-col gap-4 lg:sticky lg:top-8">
          <h2 className="text-[22px] font-normal">what you need</h2>
          <Suspense fallback={<p className="text-[var(--muted)]">checking your drawer...</p>}>
            <PartsList parts={g.parts} />
          </Suspense>
        </aside>

        <ol className="flex flex-col">
          {g.steps.map((s, i) => (
            <li key={s.title} className="border-t border-[var(--line)] py-5">
              <p className="text-[var(--muted)]">
                {String(i + 1).padStart(2, "0")} · {s.title}
              </p>
              <p className="mt-2 text-lg leading-relaxed">{s.body}</p>
              <AskStep guideId={g.id} stepIndex={i} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// Marks the parts you already own - that needs the library, hence the database.
async function PartsList({ parts }: { parts: GuidePart[] }) {
  const modules = await getModules();
  const owned = new Set(modules.map((m) => m.id));

  return (
    <ul className="flex flex-col">
      {parts.map((p) => (
        <li key={p.letter} className="flex items-baseline gap-3 border-b border-[var(--line-soft)] py-3">
          <span className="w-5 shrink-0 text-[var(--muted)]">{p.letter}</span>
          <span>{p.label}</span>
          {p.moduleId && owned.has(p.moduleId) && (
            <span className="ml-auto shrink-0 rounded-full bg-[var(--tile)] px-2 py-0.5 text-sm">
              in your drawer
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
