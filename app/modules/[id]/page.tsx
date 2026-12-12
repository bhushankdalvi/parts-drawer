import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ModuleImage from "@/components/ModuleImage";
import ModuleEditor from "@/components/ModuleEditor";
import { guides } from "@/data/guides";
import { categoryLabel } from "@/data/modules";
import { getModule, getModules } from "@/lib/modules";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const m = await getModule(id);
  return { title: m ? `${m.name} · Parts Drawer` : "Not found · Parts Drawer" };
}

export default function ModulePage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">loading module...</p>}>
      <ModuleDetail params={params} />
    </Suspense>
  );
}

async function ModuleDetail({ params }: Props) {
  const { id } = await params;
  const m = await getModule(id);
  if (!m) notFound();

  // Guides that use this module - the "what can I build with it" link.
  const ideas = guides.filter((g) => g.parts.some((p) => p.moduleId === m.id));

  // locations already in use, offered as suggestions in the editor
  const all = await getModules();
  const locations = [
    ...new Set(all.map((x) => x.location).filter((l): l is string => Boolean(l))),
  ];

  return (
    <div className="flex flex-col gap-8">
      <Link href="/" className="inline-flex min-h-11 items-center text-xl hover:text-[var(--accent)]">
        ← library
      </Link>

      <div className="flex flex-wrap gap-10">
        <div className="min-w-0 flex-[1_1_380px]">
          <div className="relative aspect-square overflow-hidden rounded-[4px] bg-[var(--tile)]">
            <ModuleImage id={m.id} src={m.imageUrl} alt={`${m.name}, photo`} mix={0} />
          </div>
        </div>

        <article className="flex min-w-0 flex-[1_1_380px] flex-col gap-6">
          <div>
            <h1 className="text-[36px] font-light leading-tight sm:text-[44px]">{m.name}</h1>
            <p className="mt-2 text-lg text-[var(--muted)]">
              {categoryLabel(m.category)} · qty {m.qty} · {m.location ?? "location not set"}
            </p>
          </div>

          <p
            className={
              "w-fit px-3 py-1 text-base " +
              (m.confidence === "high" ? "bg-[var(--tile)]" : "bg-[var(--foreground)] text-[var(--background)]")
            }
          >
            {m.confidence === "high"
              ? "identified from printed markings"
              : "best guess, please check"}
          </p>

          <p className="text-xl leading-relaxed">{m.summary}</p>

          {m.facts.length > 0 && (
            <section className="border-t border-[var(--line)] pt-6">
              <h2 className="text-[22px] font-normal">good to know</h2>
              <ul className="mt-3 flex flex-col gap-2 text-lg leading-relaxed">
                {m.facts.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span aria-hidden="true">–</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {m.seenOn && (
            <section className="border-t border-[var(--line)] pt-6">
              <h2 className="text-[22px] font-normal">how it was identified</h2>
              <p className="mt-2 text-lg leading-relaxed text-[var(--muted)]">{m.seenOn}</p>
            </section>
          )}
        </article>
      </div>

      {ideas.length > 0 && (
        <section className="flex flex-col gap-3 border-t border-[var(--line)] pt-6">
          <h2 className="text-[22px] font-normal">ideas with this part</h2>
          <ul className="flex flex-col gap-2 text-lg">
            {ideas.map((g) => (
              <li key={g.id}>
                <Link href={`/projects/${g.id}`} className="hover:text-[var(--accent)]">
                  {g.title} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ModuleEditor
        id={m.id}
        name={m.name}
        category={m.category}
        summary={m.summary}
        confidence={m.confidence}
        location={m.location}
        locations={locations}
      />
    </div>
  );
}
