import { z } from "zod";

const supabaseEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export interface SupabaseEnv {
  url: string;
  publishableKey: string;
}

type SupabaseEnvInput = {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
};

function readSupabaseEnv(): SupabaseEnvInput {
  const env: Partial<Record<string, string>> =
    typeof process === "undefined" ? {} : process.env;

  return {
    NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

async function readCloudflareSupabaseEnv(): Promise<SupabaseEnvInput> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const context = await getCloudflareContext({ async: true });
    const env = context.env as Partial<Record<string, unknown>>;

    return {
      NEXT_PUBLIC_SUPABASE_URL:
        typeof env.NEXT_PUBLIC_SUPABASE_URL === "string"
          ? env.NEXT_PUBLIC_SUPABASE_URL
          : undefined,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
        typeof env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY === "string"
          ? env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
          : undefined,
    };
  } catch {
    return {};
  }
}

function parseSupabaseEnv(input: SupabaseEnvInput): SupabaseEnv {
  const parsed = supabaseEnvSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .dev.vars for local Cloudflare development or .env.local for Next.js development.",
    );
  }

  return {
    url: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

export function isSupabaseConfigured(): boolean {
  return supabaseEnvSchema.safeParse(readSupabaseEnv()).success;
}

export function getSupabaseEnv(): SupabaseEnv {
  return parseSupabaseEnv(readSupabaseEnv());
}

export async function isServerSupabaseConfigured(): Promise<boolean> {
  if (isSupabaseConfigured()) {
    return true;
  }

  return supabaseEnvSchema.safeParse(await readCloudflareSupabaseEnv()).success;
}

export async function getServerSupabaseEnv(): Promise<SupabaseEnv> {
  const processEnv = readSupabaseEnv();

  if (supabaseEnvSchema.safeParse(processEnv).success) {
    return parseSupabaseEnv(processEnv);
  }

  return parseSupabaseEnv(await readCloudflareSupabaseEnv());
}
