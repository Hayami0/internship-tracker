"use client";

import { useState } from "react";
import { THEME_COOKIE, THEMES, type Theme } from "@/lib/theme";

const YEAR = 60 * 60 * 24 * 365;

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${YEAR}; samesite=lax${secure}`;
}

export function ThemePicker({ initial }: { initial: Theme }) {
  const [theme, setTheme] = useState(initial);
  return (
    <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <legend className="float-left mr-4 pt-1 text-muted">Colours</legend>
      <div className="flex rounded-full border-2 border-line p-0.5">
        {(Object.keys(THEMES) as Theme[]).map((option) => (
          <label
            key={option}
            className="flex min-h-10 cursor-pointer items-center rounded-full px-3 pt-1 min-[380px]:px-4 has-checked:bg-action has-checked:font-bold has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-text"
          >
            <input
              type="radio"
              name="theme"
              value={option}
              checked={theme === option}
              onChange={() => {
                setTheme(option);
                applyTheme(option);
              }}
              className="sr-only"
            />
            {THEMES[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
