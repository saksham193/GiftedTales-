import { isServerSupabaseConfigured } from "@/lib/config/env";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await isServerSupabaseConfigured())) {
      return Response.json({
        status: "degraded",
        service: "gift-platform",
        database: "not_configured",
        timestamp: new Date().toISOString(),
      });
    }

    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { error } = await supabase
      .from("templates")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true)
      .limit(1);

    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("Health check database query failed.", error);
      } else {
        console.error("Health check database query failed.");
      }

      return Response.json(
        {
          status: "degraded",
          service: "gift-platform",
          database: "unavailable",
          timestamp: new Date().toISOString(),
        },
        { status: 503 },
      );
    }

    return Response.json({
      status: "ok",
      service: "gift-platform",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Health check failed.", error);
    } else {
      console.error("Health check failed.");
    }

    return Response.json(
      {
        status: "degraded",
        service: "gift-platform",
        database: "unavailable",
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
