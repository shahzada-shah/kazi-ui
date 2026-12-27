"use client";

import { useEffect, useState, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "./button";
import { useStill } from "./parts/button-parts";
import { ArrowUpIcon } from "./parts/signs";

export type BackToTopProps = Omit<ButtonProps, "href" | "busy" | "danger"> & {
  /** How far someone has to have scrolled before it comes, in pixels. */
  after?: number;
  /** What scrolls, when it is not the page. */
  target?: RefObject<HTMLElement | null>;
  /** What it is called without words on it. */
  label?: string;
  /** Stays in the corner of the screen, or where you put it. */
  placement?: "corner" | "inline";
};

/** Puts the keyboard at the start of something that takes no focus of its own. */
function startFrom(element: HTMLElement) {
  const kept = element.getAttribute("tabindex");
  element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: true });
  if (kept === null) element.removeAttribute("tabindex");
  else element.setAttribute("tabindex", kept);
}

export function BackToTop({
  after = 480,
  target,
  label = "Back to top",
  placement = "corner",
  variant = "outline",
  icon,
  children,
  className,
  onClick,
  ...props
}: BackToTopProps) {
  const [shown, setShown] = useState(false);
  const still = useStill(props.motion);
  useEffect(() => {
    const from: HTMLElement | Window = target?.current ?? window;
    const look = () => setShown((from instanceof Window ? from.scrollY : from.scrollTop) > after);
    look();
    from.addEventListener("scroll", look, { passive: true });
    return () => from.removeEventListener("scroll", look);
  }, [after, target]);
  return (
    <span
      data-kazi=""
      inert={!shown}
      className={cn(
        "inline-flex",
        placement === "corner" && "fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30",
        !still && "transition-[opacity,translate,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        !shown && "invisible translate-y-2 opacity-0",
      )}
    >
      <Button
        {...props}
        variant={variant}
        icon={icon ?? <ArrowUpIcon />}
        aria-label={children ? undefined : label}
        className={className}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          (target?.current ?? window).scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
          // The button goes, so the keyboard starts from the top as well.
          startFrom(target?.current ?? document.body);
        }}
      >
        {children}
      </Button>
    </span>
  );
}
