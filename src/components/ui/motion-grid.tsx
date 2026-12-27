"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type MotionGridState = "idle" | "thinking" | "syncing" | "done";
export type MotionGridProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** How things stand. Each has a pattern of its own, also when nothing moves. */
    state?: MotionGridState;
    /** Five by five dots, or a flat one of seven by three for a row of text. */
    shape?: "square" | "wide";
    /** How large it is. */
    size?: ButtonSize;
    /** What a screen reader says. Left out, it is the state. */
    label?: string;
    /** Words beside it, such as what it is doing. */
    children?: ReactNode;
  };

const words: Record<MotionGridState, string> = {
  idle: "Ready",
  thinking: "Thinking",
  syncing: "Bringing up to date",
  done: "Done",
};
const sizes = {
  small: "text-[0.8125rem] [--dot:2px] [--gap:1.5px]",
  medium: "text-sm [--dot:3px] [--gap:2px]",
  large: "text-base [--dot:6px] [--gap:4px]",
};
// The dots that are full: what people see when nothing moves, and where the movement ends.
const patterns: Record<"square" | "wide", Record<MotionGridState, readonly string[]>> = {
  square: {
    idle: [".....", ".....", "..#..", ".....", "....."],
    thinking: ["..#..", ".#.#.", "#.#.#", ".#.#.", "..#.."],
    syncing: [".###.", "#....", "#...#", "....#", ".###."],
    done: [".....", "....#", "#..#.", ".##..", "....."],
  },
  wide: {
    idle: [".......", "...#...", "......."],
    thinking: ["..###..", ".#.#.#.", "..###.."],
    syncing: ["####...", "#.....#", "...####"],
    done: [".....#.", "#...#..", ".###..."],
  },
};

export function MotionGrid({
  state = "idle",
  shape = "square",
  size = "medium",
  label,
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: MotionGridProps) {
  const quiet = useStill(motion);
  const dots = useRef<HTMLSpanElement>(null);
  const [columns, rows] = shape === "square" ? [5, 5] : [7, 3];
  useEffect(() => {
    if (quiet || (state !== "thinking" && state !== "syncing")) return;
    const [middleX, middleY] = [(columns - 1) / 2, (rows - 1) / 2];
    const runs = [...(dots.current?.children ?? [])].map((dot, index) => {
      const [x, y] = [index % columns, Math.floor(index / columns)];
      // Rings that go out from the middle, or a line that walks across.
      const late = state === "thinking" ? Math.hypot(x - middleX, y - middleY) * 160 : (x + y * 0.35) * 110;
      return dot.animate?.(
        { opacity: state === "thinking" ? [0.2, 1, 0.2, 0.2] : [1, 0.2, 0.2, 1] },
        {
          duration: state === "thinking" ? 1500 : 1200,
          delay: late - 2000,
          iterations: Infinity,
          easing: "ease-in-out",
        },
      );
    });
    return () => runs.forEach((run) => run?.cancel());
  }, [state, quiet, columns, rows]);
  return (
    <span
      role="status"
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-flex items-center gap-2.5 align-middle",
        sizes[size],
      )}
    >
      <span
        ref={dots}
        aria-hidden
        data-state={state}
        className="grid shrink-0 gap-(--gap) text-(--btn-tone)"
        style={{ gridTemplateColumns: `repeat(${columns}, var(--dot))` }}
      >
        {Array.from(patterns[shape][state].join(""), (sign, index) => (
          <span
            key={index}
            className={cn(
              "size-(--dot) rounded-[0.5px] bg-current",
              !quiet && "transition-opacity duration-300",
              sign !== "#" && "opacity-20",
            )}
          />
        ))}
      </span>
      {children ? (
        <span className="text-(--btn-muted)">
          {children}
          {label && <span className="sr-only">, {label}</span>}
        </span>
      ) : (
        <span className="sr-only">{label ?? words[state]}</span>
      )}
    </span>
  );
}
