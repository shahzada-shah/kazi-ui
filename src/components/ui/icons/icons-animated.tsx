"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { IconFrame, TONE, type IconProps } from "./icon";
import { useLines } from "./icon-context";
import { SOFT, useMove, useTurnedOn } from "./icon-move";
import { BellIcon, CheckIcon, MenuIcon } from "./icons-interface";
import { RefreshIcon } from "./icons-arrows";

/* Icons that move. An entry of their own, so nobody loads them along with the others. */

export type AnimatedIconProps = Omit<IconProps, "variant"> & {
  /** Moves when a pointer comes in, or the keyboard does. The button or link around it counts too. */
  hover?: boolean;
  /** Stays as it is, always. It also does for people who ask their device for less movement. */
  still?: boolean;
};

export type AnimatedCheckIconProps = AnimatedIconProps & {
  /** Whether it is there. It draws itself when this turns on. */
  on?: boolean;
};

/** A check that is drawn in one stroke. */
export function AnimatedCheckIcon({ on = true, hover = false, still = false, ...props }: AnimatedCheckIconProps) {
  const { line, frame } = useLines(props);
  const path = useRef<SVGPathElement>(null);
  const { play } = useMove(
    path,
    [
      { strokeDashoffset: 1.02, opacity: 0 },
      { opacity: 1, offset: 0.08 },
      { strokeDashoffset: 0, opacity: 1 },
    ],
    { duration: 300, easing: SOFT },
    { hover: hover && on, still },
  );
  useTurnedOn(on, play);
  return (
    <IconFrame {...frame}>
      <path
        ref={path}
        d={CheckIcon.art.line}
        pathLength={1}
        strokeDasharray="1 2"
        opacity={on ? undefined : 0}
        {...line}
        vectorEffect={undefined}
      />
    </IconFrame>
  );
}

export type AnimatedRefreshIconProps = AnimatedIconProps & {
  /** Keeps turning while something loads. It ends its round when that is over. */
  busy?: boolean;
};

/** Two arrows that go round: once on hover, or for as long as something loads. */
export function AnimatedRefreshIcon({ busy = false, hover = true, still = false, ...props }: AnimatedRefreshIconProps) {
  const { line, frame } = useLines(props);
  const group = useRef<SVGGElement>(null);
  const { quiet } = useMove(
    group,
    [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
    { duration: 600, easing: SOFT },
    { hover: hover && !busy, still },
  );
  useEffect(() => {
    const element = group.current;
    if (!busy || quiet || !element?.animate) return;
    const turning = element.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
      duration: 1000,
      iterations: Infinity,
    });
    return () => {
      // It ends where it began.
      const { currentIteration } = turning.effect!.getComputedTiming();
      turning.effect!.updateTiming({ iterations: (currentIteration ?? 0) + 1 });
    };
  }, [busy, quiet]);
  return (
    <IconFrame {...frame}>
      <g ref={group} style={{ transformOrigin: "12px 12px" }}>
        <path d={RefreshIcon.art.line} {...line} />
      </g>
    </IconFrame>
  );
}

export type AnimatedMenuIconProps = Omit<AnimatedIconProps, "hover"> & {
  /** Whether the menu is open. Its lines then cross. */
  open?: boolean;
};

const [top, middle, bottom] = MenuIcon.art.line.split(/(?=M)/);

/** Three lines that cross once the menu is open. */
export function AnimatedMenuIcon({ open = false, still = false, ...props }: AnimatedMenuIconProps) {
  const { line, frame } = useLines(props);
  const reduced = useReducedMotion();
  const glide = {
    transformOrigin: "12px 12px",
    transition: still || reduced ? "none" : `transform 300ms ${SOFT}, opacity 150ms`,
  };
  return (
    <IconFrame {...frame}>
      <path
        d={top}
        {...line}
        style={{ ...glide, transform: open ? "rotate(45deg) scaleX(0.94) translateY(5.5px)" : "none" }}
      />
      <path d={middle} {...line} style={{ ...glide, transform: open ? "scaleX(0)" : "none", opacity: open ? 0 : 1 }} />
      <path
        d={bottom}
        {...line}
        style={{ ...glide, transform: open ? "rotate(-45deg) scaleX(0.94) translateY(-5.5px)" : "none" }}
      />
    </IconFrame>
  );
}

export type AnimatedBellIconProps = IconProps &
  Pick<AnimatedIconProps, "hover" | "still"> & {
    /** How much is new. It rings each time this grows. */
    count?: number;
  };

const swing = [0, 11, -9, 6, -3.5, 1.5, 0].map((angle, index) => ({
  transform: `rotate(${angle}deg)`,
  offset: [0, 0.13, 0.33, 0.53, 0.72, 0.88, 1][index],
}));

/** A bell that rings, on hover or when something new comes in. */
export function AnimatedBellIcon({ count = 0, hover = true, still = false, ...props }: AnimatedBellIconProps) {
  const { line, variant, frame } = useLines(props);
  const group = useRef<SVGGElement>(null);
  const { play } = useMove(group, swing, { duration: 600, easing: "ease-in-out" }, { hover, still });
  const before = useRef(count);
  useEffect(() => {
    if (count > before.current) play.current();
    before.current = count;
  }, [count, play]);
  const { art } = BellIcon;
  return (
    <IconFrame {...frame}>
      <g ref={group} style={{ transformOrigin: "12px 3px" }}>
        {variant === "duotone" && <path d={art.tone} fill="currentColor" opacity={TONE} />}
        {variant === "solid" ? <path d={art.solid} fill="currentColor" /> : <path d={art.line} {...line} />}
      </g>
    </IconFrame>
  );
}
