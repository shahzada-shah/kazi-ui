"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
}

function today() {
  const now = new Date();
  const two = (part: number) => String(part).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/**
 * Today where the person is, such as "2026-06-24". It moves on at midnight.
 * Empty on the server, which cannot know it.
 */
export const useToday = () => useSyncExternalStore(subscribe, today, () => "");
