import { describe, expect, test } from "vitest";
import { loginErrorMessage, parseLogin } from "./login";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

describe("parseLogin", () => {
  test("asks for a missing email", () => {
    expect(parseLogin(form({ email: "  ", password: "x" }))).toEqual({ error: "Enter your email." });
  });
  test("asks for a missing password", () => {
    expect(parseLogin(form({ email: "a@b.co" }))).toEqual({ error: "Enter your password." });
  });
  test("removes spaces around the email but never changes the password", () => {
    expect(parseLogin(form({ email: " a@b.co ", password: " pass " }))).toEqual({
      data: { email: "a@b.co", password: " pass " },
    });
  });
});

describe("loginErrorMessage", () => {
  test("a wrong password does not reveal whether the email exists", () => {
    expect(loginErrorMessage({ code: "invalid_credentials", status: 400 })).toBe(
      "That email and password do not match.",
    );
  });
  test("too many attempts", () => {
    expect(loginErrorMessage({ status: 429 })).toMatch(/Wait a few minutes/);
  });
  test("a paused database is not reported as a wrong password", () => {
    expect(loginErrorMessage({ status: 540 })).toMatch(/may be paused/);
    expect(loginErrorMessage({})).toMatch(/may be paused/);
  });
});
