"use client";

import { useState, type FormEvent } from "react";

// Under one guide step: ask the ai about it. Closed by default so the
// guide stays the star.
export default function AskStep({ guideId, stepIndex }: { guideId: string; stepIndex: number }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function ask(event: FormEvent) {
    event.preventDefault();
    if (!question.trim()) return;
    setBusy(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guideId, stepIndex, question }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "the server said no");
      setAnswer(data.answer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 min-h-11 w-fit text-base text-[var(--muted)] hover:text-[var(--accent)]"
      >
        ask about this step
      </button>
    );
  }

  return (
    <form onSubmit={ask} className="mt-2 flex flex-col gap-2">
      <label htmlFor={`ask-${guideId}-${stepIndex}`} className="sr-only">
        your question about step {stepIndex + 1}
      </label>
      <div className="flex gap-2">
        <input
          id={`ask-${guideId}-${stepIndex}`}
          autoFocus
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="why 1 kΩ? what if it doesn't beep?"
          className="min-h-11 min-w-0 flex-1 border border-[var(--line)] bg-[var(--background)] px-3 text-base"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 bg-[var(--foreground)] px-4 text-base text-[var(--background)] hover:bg-[var(--accent)] hover:text-white disabled:cursor-wait disabled:opacity-50"
        >
          {busy ? "thinking..." : "ask"}
        </button>
      </div>

      {answer && (
        <p className="border-l-2 border-[var(--accent)] pl-3 text-base leading-relaxed">
          {answer}
          <span className="block pt-1 text-sm text-[var(--muted)]">
            ai answer - can be wrong, check the guide.
          </span>
        </p>
      )}
      {error && (
        <p role="alert" className="text-base">
          {error}
        </p>
      )}
    </form>
  );
}
