import type { PointerEvent } from "react";

type Pull = {
  /** Runs while it moves, with how far it went since the start. */
  move: (x: number, y: number, event: globalThis.PointerEvent) => void;
  /** Runs once it is let go, or when the browser takes over. Then `done` is false. */
  end?: (x: number, y: number, done: boolean) => void;
};

/** Follows a finger, a pen or the mouse from a press until it is let go. */
export function pull(event: PointerEvent<HTMLElement>, { move, end }: Pull) {
  if (event.button > 0) return;
  const element = event.currentTarget;
  const { pointerId, clientX, clientY } = event;
  element.setPointerCapture?.(pointerId);
  const far = (now: globalThis.PointerEvent) => [now.clientX - clientX, now.clientY - clientY] as const;
  const onMove = (now: globalThis.PointerEvent) => now.pointerId === pointerId && move(...far(now), now);
  const onEnd = (now: globalThis.PointerEvent) => {
    if (now.pointerId !== pointerId) return;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onEnd);
    window.removeEventListener("pointercancel", onEnd);
    end?.(...far(now), now.type === "pointerup");
  };
  // On the window, since what is dragged may be drawn anew in another place.
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onEnd);
  window.addEventListener("pointercancel", onEnd);
}
