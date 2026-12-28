import { expect, test } from "vitest";
import { parseTheme } from "./theme";

test("only real themes are accepted", () => {
  expect(parseTheme("dark")).toBe("dark");
  expect(parseTheme("light")).toBe("light");
  for (const value of [undefined, "", "DARK", "toString", '"><script>']) {
    expect(parseTheme(value)).toBe("auto");
  }
});
