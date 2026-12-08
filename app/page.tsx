import Library from "@/components/Library";
import { modules } from "@/data/modules";

// The home page is the library.
export default function Home() {
  return <Library modules={modules} />;
}
