import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { sanitizeReturnPath } from "@/lib/auth/redirects";
import { getServerSupabaseEnv } from "@/lib/config/env";
import type { Database } from "@/types/database";

function redirectToLogin(request: NextRequest) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.searchParams.set(
    "next",
    sanitizeReturnPath(`${request.nextUrl.pathname}${request.nextUrl.search}`),
  );

  return NextResponse.redirect(loginUrl);
}

function redirectToAdmin(request: NextRequest) {
  const adminUrl = request.nextUrl.clone();
  adminUrl.pathname = "/admin";
  adminUrl.search = "";

  return NextResponse.redirect(adminUrl);
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const env = await getServerSupabaseEnv();
  const supabase = createServerClient<Database>(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({
          request,
        });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/admin") && !user) {
    return redirectToLogin(request);
  }

  if ((pathname === "/login" || pathname === "/signup") && user) {
    return redirectToAdmin(request);
  }

  return response;
}
