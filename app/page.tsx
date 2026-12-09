import { Suspense } from "react";
import Library from "@/components/Library";
import { getModules } from "@/lib/modules";

// The home page is the library. The module list comes from the database on
// every request, so that part streams in while the rest of the page is instant.
export default function Home() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">loading modules...</p>}>
      <Modules />
    </Suspense>
  );
}

async function Modules() {
  const modules = await getModules();
  return <Library modules={modules} />;
}
