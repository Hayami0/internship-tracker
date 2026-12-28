import { expect, test } from "vitest";
import { isPublicPath } from "./routes";

test("the login page is public", () => {
  expect(isPublicPath("/login")).toBe(true);
});

test.each(["/", "/applications", "/export", "/login-x", "/login/secret", "/Login", "/unknown"])(
  "%s is private",
  (path) => {
    expect(isPublicPath(path)).toBe(false);
  },
);
