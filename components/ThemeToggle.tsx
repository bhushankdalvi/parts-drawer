"use client";

import { useEffect, useState } from "react";

const KEY = "parts-drawer-theme";

// Sun / moon switch. The choice is remembered and applied to <html data-theme>,
// which flips all the color variables in globals.css.
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  // The inline script in layout.tsx already set the theme before paint;
  // read it once so the icon matches (and hydration stays calm).
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    setDark(!dark);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "switch to light mode" : "switch to dark mode"}
      className="ml-auto flex min-h-11 min-w-11 items-center justify-center hover:text-[var(--accent)]"
    >
      {dark ? (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      ) : (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )}
    </button>
  );
}
