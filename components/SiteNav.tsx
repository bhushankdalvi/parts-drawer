import Link from "next/link";

// Scan and projects are designed but not built yet, so they are shown as "soon"
// instead of links that go nowhere.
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
        <Link
          href="/"
          aria-current="page"
          className="min-h-11 hover:text-[var(--accent)]"
        >
          library
        </Link>
        <span className="min-h-11 text-[#767676]">
          scan <span className="align-middle text-sm">soon</span>
        </span>
        <span className="min-h-11 text-[#767676]">
          projects <span className="align-middle text-sm">soon</span>
        </span>
      </nav>
    </header>
  );
}
