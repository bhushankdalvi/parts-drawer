"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Remove control for one library card. Asks once, then deletes the module.
// The card itself is a link, so this sits beside it, never inside it.
export default function RemoveButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/modules?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `the server said ${res.status}`);
      }
      // Ask the server component for fresh data; the card disappears on its own.
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "something went wrong");
      setBusy(false);
    }
  }

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="min-h-11 w-fit border border-[var(--line)] px-4 text-base hover:border-[var(--foreground)] hover:text-[var(--accent)]"
      >
        remove <span className="sr-only">{name}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-1">
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          className="min-h-11 bg-[var(--foreground)] px-3 text-base text-[var(--background)] hover:bg-[var(--accent)] disabled:cursor-wait disabled:opacity-50"
        >
          {busy ? "removing..." : "remove?"}
        </button>
        <button
          type="button"
          onClick={() => setArmed(false)}
          disabled={busy}
          className="min-h-11 border border-[var(--line)] px-3 text-base"
        >
          no
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
