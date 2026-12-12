"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, categoryLabel, type Category, type Module } from "@/data/modules";
import { logout } from "@/app/login/actions";
import { useEditMode } from "./EditMode";
import EditToggle from "./EditToggle";
import ModuleImage from "./ModuleImage";
import RemoveButton from "./RemoveButton";

// Small pill used for category / confidence tags.
function Tag({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={
        "w-fit rounded-full px-2 py-0.5 text-sm " +
        (dark ? "bg-[var(--foreground)] text-[var(--background)]" : "border border-[var(--line)] text-[var(--muted)]")
      }
    >
      {children}
    </span>
  );
}

export default function Library({
  modules,
  canEdit = false,
}: {
  modules: Module[];
  canEdit?: boolean;
}) {
  const { edit } = useEditMode();
  const [category, setCategory] = useState<Category | "all">("all");
  const [location, setLocation] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  // every location in use becomes a filter option - like tags in apple notes
  const locations = useMemo(
    () => [...new Set(modules.map((m) => m.location).filter((l): l is string => Boolean(l)))],
    [modules],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules.filter((m) => {
      if (category !== "all" && m.category !== category) return false;
      if (location !== "all" && m.location !== location) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.includes(q) ||
        m.summary.toLowerCase().includes(q)
      );
    });
  }, [modules, category, location, query]);

  function toggleSearch() {
    if (searchOpen) setQuery("");
    setSearchOpen(!searchOpen);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[40px] font-light leading-tight sm:text-[48px]">my drawer</h1>
        <div className="flex items-center gap-3">
          {canEdit ? (
            <div className="flex items-center gap-2">
              <EditToggle />
              <form action={logout}>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center px-2 text-lg text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  log out
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center px-2 text-lg text-[var(--muted)] hover:text-[var(--accent)]"
            >
              log in
            </Link>
          )}
          <Link
            href="/scan"
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--foreground)] px-5 text-lg text-[var(--background)] hover:bg-[var(--accent)] hover:text-white"
          >
            + add item
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-h-12 items-center gap-2">
          {searchOpen && (
            <label className="flex min-h-12 w-full items-center gap-3 rounded-full border border-[var(--line)] px-4 sm:w-[340px]">
              <span className="sr-only">Search modules</span>
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="search modules"
                className="h-12 w-full bg-transparent text-lg outline-none placeholder:text-[var(--placeholder)]"
              />
            </label>
          )}
          <button
            type="button"
            aria-label={searchOpen ? "close search" : "search modules"}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
            className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-[var(--line)] hover:bg-[var(--tile)]"
          >
            {searchOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M16 16l5 5" />
              </svg>
            )}
          </button>
        </div>

        <label className="relative">
          <span className="sr-only">Filter by category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category | "all")}
            className="min-h-12 appearance-none rounded-full border border-[var(--line)] bg-transparent py-0 pl-4 pr-10 text-lg"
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

        {locations.length > 0 && (
          <label className="relative">
            <span className="sr-only">Filter by location</span>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="min-h-12 appearance-none rounded-full border border-[var(--line)] bg-transparent py-0 pl-4 pr-10 text-lg"
            >
              <option value="all">locations</option>
              {locations.map((l) => (
                <option key={l} value={l}>
                  {l}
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
        )}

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
              setLocation("all");
            }}
            className="mt-4 min-h-12 bg-[var(--foreground)] px-6 text-[var(--background)]"
          >
            clear filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead className="text-sm text-[var(--muted)]">
              <tr className="border-b border-[var(--line)]">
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
                <tr key={m.id} className="border-b border-[var(--line-soft)]">
                  <td className="py-2">
                    <Link href={`/modules/${m.id}`} className="flex items-center gap-3 hover:text-[var(--accent)]">
                      <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-[4px] bg-[var(--tile)]">
                        <ModuleImage id={m.id} src={m.imageUrl} alt="" mix={0} />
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
