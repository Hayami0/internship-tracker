"use client";

import { useSyncExternalStore } from "react";
import { localToday } from "./dates";

const read = () => {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return `${localToday()}|${zone}`;
};

// Look again when you come back to the tab, in case it stayed open past midnight.
const subscribe = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};

// Today's date and time zone on this device. The server cannot know them, so
// the first drawing uses the server's own date and is corrected straight away.
export function useClock(serverToday: string) {
  const [today, timeZone] = useSyncExternalStore(
    subscribe,
    read,
    () => `${serverToday}|UTC`,
  ).split("|");
  return { today, timeZone };
}
