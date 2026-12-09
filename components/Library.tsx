"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { categories, categoryLabel, type Category, type Module } from "@/data/modules";
import CategoryIcon from "./CategoryIcon";
import { useEditMode } from "./EditMode";
import ModuleImage from "./ModuleImage";
import RemoveButton from "./RemoveButton";
import StyleSwitch from "./StyleSwitch";

const STORAGE_KEY = "parts-drawer-card-style";

export default function Library({ modules }: { modules: Module[] }) {
  const { edit, toggle } = useEditMode();
  const [pixel, setPixel] = useState(false);
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");

  // Remember the chosen card style. Storage can be blocked, so this never throws.
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "pixel") setPixel(true);
    } catch {}
  }, []);

  function changeStyle(next: boolean) {
    setPixel(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "pixel" : "photo");
    } catch {}
  }

  const topics = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, count: modules.filter((m) => m.category === c.id).length }))
        .filter((c) => c.count > 0),
    [modules],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules.filter((m) => {
      if (category !== "all" && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.includes(q) ||
        m.summary.toLowerCase().includes(q)
      );
    });
  }, [modules, category, query]);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-[40px] font-light leading-tight sm:text-[48px]">my drawer</h1>
          <p className="text-[var(--muted)]">
            {modules.length} modules · {topics.length} categories
          </p>
        </div>
        <StyleSwitch pixel={pixel} onChange={changeStyle} />
      </div>

      {edit && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[var(--tile)] px-4 py-3">
          <p className="text-lg">editing - remove a module under its card</p>
          <button
            type="button"
            onClick={toggle}
            className="inline-flex min-h-11 items-center bg-[#111] px-4 text-lg text-white hover:bg-[var(--accent)]"
          >
            done
          </button>
        </div>
      )}

      <section aria-labelledby="topics-heading" className="flex flex-col gap-4">
        <h2 id="topics-heading" className="text-[22px] font-normal">
          explore topics
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-4 text-center">
          {[{ id: "all" as const, label: "all", count: modules.length }, ...topics].map((t) => {
            const active = category === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(t.id)}
                className={
                  "flex min-h-[132px] flex-col items-center justify-center gap-2 px-3 py-5 transition-colors " +
                  (active
                    ? "bg-[#111] text-white"
                    : "bg-[var(--tile)] text-[#111] hover:bg-[#e8e8e8]")
                }
              >
                <CategoryIcon id={t.id} />
                <span className="text-lg">
                  {t.label} <span className="opacity-70">{t.count}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Modules" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="flex min-h-12 w-full items-center gap-3 bg-[var(--tile)] px-4 sm:w-[360px]">
            <span className="sr-only">Search modules</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M16 16l5 5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="search modules"
              className="h-12 w-full bg-transparent text-lg outline-none placeholder:text-[#767676]"
            />
          </label>
          <p className="text-[var(--muted)]" aria-live="polite">
            {shown.length === modules.length
              ? `${shown.length} modules`
              : `${shown.length} of ${modules.length} modules`}
          </p>
        </div>

        {shown.length === 0 ? (
          <div className="bg-[var(--tile)] p-10 text-center">
            <p className="text-xl">nothing matches</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="mt-4 min-h-12 bg-[#111] px-6 text-white"
            >
              clear filters
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-x-6 gap-y-10">
            {shown.map((m, i) => (
              <li key={m.id} className="flex flex-col gap-2">
                <Link href={`/modules/${m.id}`} className="group block">
                  <div className="relative aspect-square overflow-hidden bg-[var(--tile)]">
                    <ModuleImage id={m.id} src={m.imageUrl} alt={m.name} mix={pixel ? 100 : 0} delay={i * 50} />
                    {m.confidence === "check" && (
                      <span className="absolute left-3 top-3 bg-[#111] px-2 py-1 text-sm text-white">
                        check me
                      </span>
                    )}
                  </div>
                  <div className="pt-3 text-xl group-hover:text-[var(--accent)]">{m.name}</div>
                  <div className="text-[var(--muted)]">
                    {categoryLabel(m.category)} · qty {m.qty} · {m.location ?? "location not set"}
                  </div>
                </Link>
                {edit && <RemoveButton id={m.id} name={m.name} />}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
