"use client";

import { useEffect, useRef, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { scaleOf, shrink } from "@/lib/scale";

/**
 * A quiet surface that glides to the thing someone is at, in a box of things marked with `data-glide`.
 * Put it first in the box, which has to be placed, and give the things `relative`. In a list it is a row of its own, so put it last there,
 * with `-z-1`, and give the list `isolate`.
 */
export function Glide({
  box,
  still,
  row = false,
  className,
}: {
  box: RefObject<HTMLElement | null>;
  still: boolean;
  /** It lies in a list. */ row?: boolean;
  className?: string;
}) {
  const pill = useRef<HTMLElement>(null);
  const Tag = row ? "li" : "span";
  useEffect(() => {
    const [area, mark] = [box.current, pill.current];
    if (!area || !mark) return;
    let shown = false;
    const hide = () => {
      shown = false;
      mark.style.opacity = "0";
    };
    const go = (event: Event) => {
      const found = (event.target as Element).closest?.<HTMLElement>("[data-glide]");
      if (!found || !area.contains(found)) return event.type === "pointerover" ? hide() : undefined;
      // A tap leaves no mark, and neither does a click that only sets the focus.
      if (
        event.type === "pointerover"
          ? (event as PointerEvent).pointerType === "touch"
          : !found.matches(":focus-visible")
      )
        return;
      const scale = scaleOf(area);
      const [around, at] = [area, found].map((each) => shrink(each.getBoundingClientRect(), scale));
      // It only glides from one to another. At first it is simply there.
      mark.style.transitionProperty =
        shown && !still ? "translate, width, height, opacity" : still ? "none" : "opacity";
      mark.style.translate = `${at.left - around.left + area.scrollLeft - area.clientLeft}px ${at.top - around.top + area.scrollTop - area.clientTop}px`;
      mark.style.width = `${at.width}px`;
      mark.style.height = `${at.height}px`;
      mark.style.opacity = "1";
      shown = true;
    };
    const leave = (event: FocusEvent) => !area.contains(event.relatedTarget as Node | null) && hide();
    area.addEventListener("pointerover", go);
    area.addEventListener("pointerleave", hide);
    area.addEventListener("focusin", go);
    area.addEventListener("focusout", leave);
    return () => {
      area.removeEventListener("pointerover", go);
      area.removeEventListener("pointerleave", hide);
      area.removeEventListener("focusin", go);
      area.removeEventListener("focusout", leave);
    };
  }, [box, still]);
  return (
    <Tag
      ref={pill as never}
      role={row ? "presentation" : undefined}
      aria-hidden
      data-glider=""
      className={cn(
        "pointer-events-none absolute top-0 left-0 rounded-[min(0.5rem,var(--btn-corner))] bg-(--btn-soft) opacity-0 duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className,
      )}
    />
  );
}
