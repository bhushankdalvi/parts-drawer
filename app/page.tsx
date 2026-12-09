import { Suspense } from "react";
import Library from "@/components/Library";
import { getModules } from "@/lib/modules";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// The home page is the library. The module list comes from the database on
// every request, so that part streams in while the rest of the page is instant.
// ?edit=1 (the pencil in the nav) shows the remove controls.
export default function Home({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">loading modules...</p>}>
      <Modules searchParams={searchParams} />
    </Suspense>
  );
}

async function Modules({ searchParams }: Props) {
  const [modules, query] = await Promise.all([getModules(), searchParams]);
  return <Library modules={modules} edit={query.edit === "1"} />;
}
