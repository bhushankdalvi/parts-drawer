"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { categories, categoryLabel, type Category, type Module } from "@/data/modules";
import { useEditMode } from "./EditMode";
import ModuleImage from "./ModuleImage";
import RemoveButton from "./RemoveButton";
import StyleSwitch from "./StyleSwitch";

const STORAGE_KEY = "parts-drawer-card-style";

// Small pill used for category / confidence tags.
function Tag({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={
        "w-fit rounded-full px-2 py-0.5 text-sm " +
        (dark ? "bg-[#111] text-white" : "border border-[#dddddd] text-[var(--muted)]")
      }
    >
      {children}
    </span>
  );
}

export default function Library({ modules }: { modules: Module[] }) {
  const { edit, toggle } = useEditMode();
  const [pixel, setPixel] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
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

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[40px] font-light leading-tight sm:text-[48px]">my drawer</h1>
        <div className="flex flex-wrap items-center gap-4">
          <StyleSwitch pixel={pixel} onChange={changeStyle} />
          <Link
            href="/scan"
            className="inline-flex min-h-11 items-center rounded-full bg-[#111] px-5 text-lg text-white hover:bg-[var(--accent)]"
          >
            + add item
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-12 w-full items-center gap-3 rounded-full border border-[#dddddd] px-4 sm:w-[340px]">
          <span className="sr-only">Search modules</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M16 16l5 5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="type and hit enter..."
            className="h-12 w-full bg-transparent text-lg outline-none placeholder:text-[#767676]"
          />
        </label>

        <label className="relative">
          <span className="sr-only">Filter by category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category | "all")}
            className="min-h-12 appearance-none rounded-full border border-[#dddddd] bg-transparent py-0 pl-4 pr-10 text-lg"
          >
            <option value="all">categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </label>

        <p className="text-[var(--muted)]" aria-live="polite">
          {shown.length === modules.length
            ? `${shown.length} modules`
            : `${shown.length} of ${modules.length} modules`}
        </p>

        <div className="ml-auto flex gap-1">
          <button
            type="button"
            aria-label="grid view"
            aria-pressed={view === "grid"}
            onClick={() => setView("grid")}
            className={
              "flex min-h-11 min-w-11 items-center justify-center " +
              (view === "grid" ? "bg-[#111] text-white" : "hover:bg-[var(--tile)]")
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="4" y="4" width="7" height="7" />
              <rect x="13" y="4" width="7" height="7" />
              <rect x="4" y="13" width="7" height="7" />
              <rect x="13" y="13" width="7" height="7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="list view"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={
              "flex min-h-11 min-w-11 items-center justify-center " +
              (view === "list" ? "bg-[#111] text-white" : "hover:bg-[var(--tile)]")
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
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

      {shown.length === 0 ? (
        <div className="bg-[var(--tile)] p-10 text-center">
          <p className="text-xl">nothing matches</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-12 bg-[#111] px-6 text-white"
          >
            clear filters
          </button>
        </div>
      ) : view === "grid" ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-x-6 gap-y-10">
          {shown.map((m, i) => (
            <li key={m.id} className="flex flex-col gap-2">
              <Link href={`/modules/${m.id}`} className="group block">
                <div className="relative aspect-square overflow-hidden rounded-[4px] bg-[var(--tile)]">
                  <ModuleImage id={m.id} src={m.imageUrl} alt={m.name} mix={pixel ? 100 : 0} delay={i * 50} />
                </div>
                <div className="pt-3 text-xl group-hover:text-[var(--accent)]">{m.name}</div>
                <div className="text-[var(--muted)]">{m.summary.split(".")[0]}</div>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Tag>{categoryLabel(m.category)}</Tag>
                  {m.confidence === "check" && <Tag dark>check me</Tag>}
                  <span className="text-sm text-[var(--muted)]">qty {m.qty}</span>
                  <span className="text-sm text-[var(--muted)]">
                    {m.location ?? "no location"}
                  </span>
                </div>
              </Link>
              {edit && <RemoveButton id={m.id} name={m.name} />}
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead className="text-sm text-[var(--muted)]">
              <tr className="border-b border-[#dddddd]">
                <th className="py-2 font-normal">item</th>
                <th className="font-normal">available</th>
                <th className="font-normal">category</th>
                <th className="font-normal">location</th>
                <th className="font-normal">tags</th>
                {edit && <th className="font-normal"> </th>}
              </tr>
            </thead>
            <tbody>
              {shown.map((m) => (
                <tr key={m.id} className="border-b border-[#eeeeee]">
                  <td className="py-2">
                    <Link href={`/modules/${m.id}`} className="flex items-center gap-3 hover:text-[var(--accent)]">
                      <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-[4px] bg-[var(--tile)]">
                        <ModuleImage id={m.id} src={m.imageUrl} alt="" mix={pixel ? 100 : 0} />
                      </span>
                      <span>{m.name}</span>
                    </Link>
                  </td>
                  <td>{m.qty}</td>
                  <td>{categoryLabel(m.category)}</td>
                  <td>{m.location ?? "-"}</td>
                  <td className="py-2">
                    <span className="flex flex-wrap gap-1">
                      {m.confidence === "check" ? <Tag dark>check me</Tag> : <Tag>from markings</Tag>}
                    </span>
                  </td>
                  {edit && (
                    <td className="py-2">
                      <RemoveButton id={m.id} name={m.name} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
