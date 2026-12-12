import Link from "next/link";
import { connection } from "next/server";
import { logout } from "@/app/login/actions";
import { createClient } from "@/lib/supabase/server";

// The log in / log out link in the nav. Reading the session is request-time
// data, so the nav wraps this in <Suspense> to keep the rest of the page static.
export default async function AuthLink() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (data?.claims) {
    return (
      <form action={logout}>
        <button
          type="submit"
          className="flex min-h-11 items-center px-2 text-lg text-[var(--muted)] hover:text-[var(--accent)]"
        >
          log out
        </button>
      </form>
    );
  }

  return (
    <Link
      href="/login"
      className="flex min-h-11 items-center px-2 text-lg text-[var(--muted)] hover:text-[var(--accent)]"
    >
      log in
    </Link>
  );
}
