import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { login } from "./actions";

export const metadata = { title: "log in · Parts Drawer" };

type Props = { searchParams: Promise<{ error?: string }> };

// Reading the session and the error message needs the request, so the form
// streams inside Suspense instead of blocking the page shell.
export default function LoginPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">loading...</p>}>
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginForm({ searchParams }: Props) {
  // the session and the error message are only known per request
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect("/library");

  const { error } = await searchParams;

  return (
    <div className="flex max-w-[420px] flex-col gap-6">
      <div>
        <h1 className="text-[36px] font-light leading-tight sm:text-[44px]">log in</h1>
        <p className="mt-2 text-lg leading-relaxed text-[var(--muted)]">
          only the owner can change the library. looking around stays open to everyone.
        </p>
      </div>

      {error && (
        <p role="alert" className="border border-[var(--foreground)] p-3 text-base">
          {error}
        </p>
      )}

      <form action={login} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-base">
            email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-base">
            password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="min-h-11 border border-[var(--line)] bg-[var(--background)] px-3 text-lg"
          />
        </div>
        <button
          type="submit"
          className="min-h-11 w-fit cursor-pointer bg-[var(--foreground)] px-5 py-3 text-lg text-[var(--background)] hover:bg-[var(--accent)] hover:text-white"
        >
          log in
        </button>
      </form>
    </div>
  );
}
