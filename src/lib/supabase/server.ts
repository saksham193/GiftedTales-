import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getServerSupabaseEnv } from "@/lib/config/env";
import type { Database } from "@/types/database";

export async function createClient() {
  const env = await getServerSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },

      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          /*
           * Server Components cannot always write cookies.
           * Authentication session refresh will later be handled
           * through Next.js Proxy.
           */
        }
      },
    },
  });
}
