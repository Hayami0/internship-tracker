import { createHash, timingSafeEqual } from "node:crypto";

// Checks the password that Vercel sends with the daily job. If the setting is
// missing or too short, nobody gets in.
export function hasSecret(header: string | null, secret: string | undefined): boolean {
  if (!header || !secret || secret.length < 16) return false;
  // timingSafeEqual always takes equally long, so nobody can guess the secret
  // letter by letter by measuring the time. It needs inputs of equal length.
  return timingSafeEqual(hash(header), hash(`Bearer ${secret}`));
}

function hash(text: string) {
  return createHash("sha256").update(text).digest();
}
