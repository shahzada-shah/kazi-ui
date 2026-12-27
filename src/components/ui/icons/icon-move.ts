"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";
const AREAS = "a, button, label, summary, [role=button], [role=link], [role=menuitem], [role=option], [role=tab]";

/** Runs the move on hover, and gives back a way to run it. A move always finishes, so leaving early never cuts it short. */
export function useMove(
  target: RefObject<SVGElement | null>,
  frames: Keyframe[],
  timing: KeyframeAnimationOptions,
  { hover, still }: { hover: boolean; still: boolean },
) {
  const reduced = useReducedMotion();
  const quiet = still || reduced;
  const play = useRef(() => {});
  useEffect(() => {
    let running: Animation | undefined;
    play.current = () => {
      if (quiet || running?.playState === "running") return;
      running = target.current?.animate?.(frames, timing);
    };
  });
  useEffect(() => {
    const element = target.current;
    const area = element?.closest(AREAS) ?? element?.ownerSVGElement;
    if (!hover || !area) return;
    const enter = () => play.current();
    const focus = (event: Event) => (event.target as Element).matches(":focus-visible") && play.current();
    area.addEventListener("pointerenter", enter);
    area.addEventListener("focusin", focus);
    return () => {
      area.removeEventListener("pointerenter", enter);
      area.removeEventListener("focusin", focus);
    };
  }, [hover, target]);
  return { play, quiet };
}

/** Runs it when something turns on, and not when it was on from the start. */
export function useTurnedOn(on: boolean, play: RefObject<() => void>) {
  const before = useRef(on);
  useEffect(() => {
    if (on && !before.current) play.current();
    before.current = on;
  }, [on, play]);
}
