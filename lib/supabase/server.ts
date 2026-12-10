import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// A Supabase client that knows who is logged in, from the request cookies.
// Only ever used on the server - the key never reaches the browser.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // A Server Component cannot write cookies. proxy.ts refreshes
            // the session instead, so this is safe to ignore here.
          }
        },
      },
    },
  );
}
