import Link from "next/link";
import { Suspense } from "react";
import AuthLink from "./AuthLink";
import ThemeToggle from "./ThemeToggle";

// Projects is designed but not built yet, so it is shown as "soon"
// instead of a link that goes nowhere.
export default function SiteNav() {
  return (
    <header className="mx-auto w-full max-w-[1200px] px-6 pt-8">
      <nav
        aria-label="Main"
        className="flex flex-wrap items-start gap-x-12 gap-y-3 text-[28px] font-light leading-tight sm:text-[32px]"
      >
        <Link href="/" className="leading-[1.1] hover:text-[var(--accent)]">
          parts
          <br />
          drawer
        </Link>
        <Link href="/library" className="min-h-11 hover:text-[var(--accent)]">
          library
        </Link>
        <Link href="/scan" className="min-h-11 hover:text-[var(--accent)]">
          scan
        </Link>
        <Link href="/projects" className="min-h-11 hover:text-[var(--accent)]">
          projects
        </Link>
        <ThemeToggle />
        <Suspense fallback={<span aria-hidden="true" className="min-h-11 w-16" />}>
          <AuthLink />
        </Suspense>
      </nav>
    </header>
  );
}
