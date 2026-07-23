import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/types/database";

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null = null;

function getBrowserSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(
      "Media uploads are not configured for this local development session.",
    );
  }

  try {
    new URL(supabaseUrl);
  } catch {
    throw new Error(
      "Media uploads are not configured for this local development session.",
    );
  }

  return {
    url: supabaseUrl,
    publishableKey: supabasePublishableKey,
  };
}

export function createClient() {
  if (browserClient) {
    return browserClient;
  }

  const env = getBrowserSupabaseEnv();

  browserClient = createBrowserClient<Database>(env.url, env.publishableKey);

  return browserClient;
}
