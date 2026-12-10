import { Suspense } from "react";
import { connection } from "next/server";
import Library from "@/components/Library";
import { getModules } from "@/lib/modules";
import { createClient } from "@/lib/supabase/server";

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
  // who is logged in can only be known once the request arrives
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const modules = await getModules();
  return <Library modules={modules} canEdit={Boolean(data?.claims)} />;
}
