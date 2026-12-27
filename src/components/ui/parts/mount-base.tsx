"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { paces, useStill } from "./button-parts";
import { dress } from "./dress";

export type MountProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Whether it is there. It leaves the page once it has gone. */
    open?: boolean;
    /** What comes and goes. */
    children?: ReactNode;
    /** How fast, by name or in milliseconds. It leaves a little faster than it comes. */
    speed?: "slow" | "normal" | "fast" | number;
    /** Also comes in the first time, when the page opens. */
    appears?: boolean;
    /** Stays on the page while it is gone, out of sight, so what was typed in it is kept. */
    keeps?: boolean;
    /** Runs once it has gone. */
    onGone?: () => void;
  };

/** Comes, stays and goes. A change of mind midway turns around from there. */
export function MountBase({
  open = true,
  children,
  speed = "normal",
  appears = false,
  keeps = false,
  onGone,
  away,
  comes,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: MountProps & {
  /** Classes for when it is gone. */
  away?: string;
  /** The same, for where it starts from. */
  comes?: string;
}) {
  const still = useStill(motion);
  const time = still ? 0 : typeof speed === "number" ? Math.max(0, Math.min(speed, 800)) : paces[speed];
  const [there, setThere] = useState(open);
  const [came, setCame] = useState(appears);
  if (open && !there) {
    setThere(true);
    setCame(true);
  }
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  });
  useEffect(() => {
    if (open || !there) return;
    const timer = setTimeout(() => {
      setThere(false);
      gone.current?.();
    }, time * 0.7);
    return () => clearTimeout(timer);
  }, [open, there, time]);
  if (!there && !keeps) return null;
  return (
    <div
      {...props}
      inert={!open}
      {...dress(
        {
          accent,
          theme,
          motion,
          corners,
          className,
          style: {
            "--time": `${open ? time : Math.round(time * 0.7)}ms`,
            ...style,
            ...(!there && { display: "none" }),
          } as CSSProperties,
        },
        "min-w-0",
        !still &&
          "transition-[opacity,translate,scale] ease-[cubic-bezier(0.22,1,0.36,1)] [transition-duration:var(--time)]",
        !still && open && came && cn("starting:opacity-0", comes),
        !open && cn("opacity-0", away),
      )}
    >
      {children}
    </div>
  );
}
