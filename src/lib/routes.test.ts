import { expect, test } from "vitest";
import { hasOwnLock, isPublicPath } from "./routes";

test.each(["/login", "/register"])("%s is public", (path) => {
  expect(isPublicPath(path)).toBe(true);
});

test.each(["/", "/applications", "/export", "/profile", "/documents/resume", "/api", "/api/keep-alive", "/login-x", "/login/secret", "/Login", "/register/x", "/registered", "/unknown"])(
  "%s is private",
  (path) => {
    expect(isPublicPath(path)).toBe(false);
  },
);

test("only the daily job checks its own secret instead of a login", () => {
  expect(hasOwnLock("/api/keep-alive")).toBe(true);
});

test.each(["/", "/export", "/api", "/api/keep-alive/", "/api/keep-alive/x", "/API/keep-alive"])(
  "%s needs a login",
  (path) => {
    expect(hasOwnLock(path)).toBe(false);
  },
);
