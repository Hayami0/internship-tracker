// The only pages a visitor may see without logging in. Everything else is
// private by default, so a page we forget about is locked, not open.
export function isPublicPath(pathname: string): boolean {
  return pathname === "/login" || pathname === "/register";
}

// The daily job is called by Vercel, which cannot log in. It checks its own
// secret instead, in src/app/api/keep-alive/route.ts.
export function hasOwnLock(pathname: string): boolean {
  return pathname === "/api/keep-alive";
}
