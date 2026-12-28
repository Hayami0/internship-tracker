import { expect, test } from "vitest";
import { parseRegister, registerErrorMessage } from "./register";

const good = {
  code: " ABCD-EFGH-JKLM ",
  email: " a@b.co ",
  password: "a long password",
  again: "a long password",
};

function parse(changes: Partial<typeof good> = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...good, ...changes })) data.set(key, value);
  return parseRegister(data);
}

test("accepts good answers", () => {
  expect(parse()).toEqual({
    data: { code: "ABCD-EFGH-JKLM", email: "a@b.co", password: "a long password" },
  });
});

test.each([
  [{ code: " " }, /invite code/],
  [{ code: "A".repeat(51) }, /does not work/],
  [{ email: "nope" }, /email address/],
  [{ password: "123456789", again: "123456789" }, /at least 10/],
  [{ password: "é".repeat(37), again: "é".repeat(37) }, /shorter/],
  [{ again: "a long passwore" }, /not the same/],
])("refuses %j", (changes, message) => {
  expect(parse(changes)).toEqual({ error: expect.stringMatching(message) });
});

test("an empty form does not crash", () => {
  expect(parseRegister(new FormData())).toEqual({ error: "Enter your invite code." });
});

test.each([
  [{ status: 403, message: "invite_not_valid" }, /Ask for a new one/],
  [{ code: "user_already_exists", status: 422 }, /Log in instead/],
  [{ code: "signup_disabled", status: 422 }, /turned off/],
  [{ status: 429 }, /Wait a few minutes/],
  [{ status: 500, message: "secret detail" }, /could not be made/],
])("explains %j", (error, message) => {
  expect(registerErrorMessage(error)).toMatch(message);
  expect(registerErrorMessage(error)).not.toMatch(/secret detail/);
});
