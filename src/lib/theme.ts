export const THEMES = { auto: "Automatic", light: "Light", dark: "Dark" } as const;
export type Theme = keyof typeof THEMES;
export const THEME_COOKIE = "theme";

// Anything unexpected means Automatic: follow the device.
export function parseTheme(value: string | undefined): Theme {
  return value === "light" || value === "dark" ? value : "auto";
}
