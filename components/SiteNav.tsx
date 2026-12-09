import Link from "next/link";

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
        <Link href="/" className="min-h-11 hover:text-[var(--accent)]">
          library
        </Link>
        <Link href="/scan" className="min-h-11 hover:text-[var(--accent)]">
          scan
        </Link>
        <span className="min-h-11 text-[#767676]">
          projects <span className="align-middle text-sm">soon</span>
        </span>
        <Link
          href="/?edit=1"
          aria-label="edit the library"
          className="ml-auto flex min-h-11 min-w-11 items-center justify-center hover:text-[var(--accent)]"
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
        </Link>
      </nav>
    </header>
  );
}
