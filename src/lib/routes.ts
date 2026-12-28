// The only page a visitor may see without logging in. Everything else is
// private by default, so a page we forget about is locked, not open.
export function isPublicPath(pathname: string): boolean {
  return pathname === "/login";
}
