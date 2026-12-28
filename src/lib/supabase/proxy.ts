import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { contentSecurityPolicy } from "../csp";
import { supabaseEnv } from "../env";
import { hasOwnLock, isPublicPath } from "../routes";
import { loginCookie } from "./cookies";

// Runs before every page. It refreshes the login, then decides whether the
// visitor may continue.
export async function updateSession(request: NextRequest) {
  if (hasOwnLock(request.nextUrl.pathname)) return NextResponse.next();

  // Next.js reads the policy from the request and puts the code on its scripts.
  const policy = contentSecurityPolicy(
    Buffer.from(crypto.randomUUID()).toString("base64"),
    process.env.NODE_ENV === "development",
  );
  request.headers.set("Content-Security-Policy", policy);
  const proceed = () => {
    const next = NextResponse.next({ request });
    next.headers.set("Content-Security-Policy", policy);
    return next;
  };

  let response = proceed();
  const { url, key } = supabaseEnv();

  const supabase = createServerClient(url, key, {
    cookieOptions: loginCookie,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = proceed();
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
