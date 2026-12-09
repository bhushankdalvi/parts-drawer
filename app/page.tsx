import Link from "next/link";
import { Suspense } from "react";
import ModuleImage from "@/components/ModuleImage";
import { categoryLabel } from "@/data/modules";
import { getModules } from "@/lib/modules";

// The landing page is the drawer itself: just the items, nothing to manage.
export default function Home() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">loading modules...</p>}>
      <Catalogue />
    </Suspense>
  );
}

async function Catalogue() {
  const modules = await getModules();

  return (
    <div className="flex flex-col gap-10">
      <h1 className="text-[40px] font-light leading-tight sm:text-[48px]">my drawer</h1>

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-x-6 gap-y-10">
        {modules.map((m) => (
          <li key={m.id}>
            <Link href={`/modules/${m.id}`} className="group block">
              <div className="relative aspect-square overflow-hidden bg-[var(--tile)]">
                <ModuleImage id={m.id} src={m.imageUrl} alt={m.name} mix={0} />
                {m.confidence === "check" && (
                  <span className="absolute left-3 top-3 bg-[var(--foreground)] px-2 py-1 text-sm text-[var(--background)]">
                    check me
                  </span>
                )}
              </div>
              <div className="pt-3 text-xl group-hover:text-[var(--accent)]">{m.name}</div>
              <div className="text-[var(--muted)]">
                {categoryLabel(m.category)} · qty {m.qty} · {m.location ?? "location not set"}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
