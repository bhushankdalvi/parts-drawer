import { Suspense } from "react";
import Library from "@/components/Library";
import { getModules } from "@/lib/modules";

// The library is where you manage the drawer: filters, editing, adding.
// The module list comes from the database on every request, so that part
// streams in while the rest of the page is instant.
export default function LibraryPage() {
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
