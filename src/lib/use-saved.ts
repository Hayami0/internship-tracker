"use client";

import { useState } from "react";

// After saving, the page needs a moment to load the new value. This shows what
// you saved straight away, until the page itself has something new.
export function useSaved<T>(fromPage: T): [T, (value: T) => void] {
  const [saved, setSaved] = useState<{ before: T; value: T } | null>(null);
  const value = saved && saved.before === fromPage ? saved.value : fromPage;
  return [value, (next) => setSaved({ before: fromPage, value: next })];
}
