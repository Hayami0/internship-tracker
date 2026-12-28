import { expect, test } from "vitest";
import { contentSecurityPolicy } from "./csp";

test("only scripts with this visit's code may run", () => {
  const policy = contentSecurityPolicy("abc123", false);
  const scripts = policy.split("; ").find((rule) => rule.startsWith("script-src "));
  expect(scripts).toBe("script-src 'self' 'nonce-abc123'");
  expect(policy).toContain("default-src 'self'");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).toContain("object-src 'none'");
});

test("eval is allowed only while developing", () => {
  expect(contentSecurityPolicy("x", false)).not.toContain("unsafe-eval");
  expect(contentSecurityPolicy("x", true)).toContain("unsafe-eval");
});
