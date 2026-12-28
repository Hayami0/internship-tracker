import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "../env";
import { isPublicPath } from "../routes";

// Runs before every page. It refreshes the login, then decides whether the
// visitor may continue.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  // Keep this directly after createServerClient. getClaims() checks the
  // signature on the login cookie, so an invented cookie is rejected.
  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims);
  const isPublic = isPublicPath(request.nextUrl.pathname);

  if (!loggedIn && !isPublic) return redirectTo("/login", request, response);
  if (loggedIn && isPublic) return redirectTo("/", request, response);
  return response;
}

function redirectTo(path: string, request: NextRequest, response: NextResponse) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  // Carry over refreshed or cleared login cookies.
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}
