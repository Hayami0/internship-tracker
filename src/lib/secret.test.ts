import { expect, test } from "vitest";
import { hasSecret } from "./secret";

const secret = "a-long-test-value-0123456789";

test("the right secret opens the door", () => {
  expect(hasSecret(`Bearer ${secret}`, secret)).toBe(true);
});

test.each([null, "", secret, "Bearer ", `Bearer ${secret}x`, `bearer ${secret}`, "Bearer undefined"])(
  "%j is refused",
  (header) => {
    expect(hasSecret(header, secret)).toBe(false);
  },
);

test.each([undefined, "", "short"])("a missing or short secret (%j) locks everyone out", (bad) => {
  expect(hasSecret(`Bearer ${bad}`, bad)).toBe(false);
});
