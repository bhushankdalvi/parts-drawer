"use client";

import { useEditMode } from "./EditMode";

// The pencil in the nav: turns edit mode on and off.
export default function EditToggle() {
  const { edit, toggle } = useEditMode();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={edit}
      aria-label="edit the library"
      className={
        "flex min-h-11 min-w-11 items-center justify-center " +
        (edit ? "bg-[var(--foreground)] text-[var(--background)]" : "hover:text-[var(--accent)]")
      }
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M4 20l4-1L19 8l-3-3L5 16l-1 4z" />
        <path d="M14 6l3 3" />
      </svg>
    </button>
  );
}
