import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnv } from "@/lib/config/env";
import type { Database } from "@/types/database";

export function createClient() {
  const env = getSupabaseEnv();

  return createBrowserClient<Database>(env.url, env.publishableKey);
}
