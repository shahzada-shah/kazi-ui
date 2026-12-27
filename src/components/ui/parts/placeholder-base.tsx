"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Skeleton } from "../skeleton";
import { fact, useStill } from "./button-parts";
import { Outline } from "./shaped";
import { dress } from "./dress";

export type PlaceholderBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What is being made. */
    label?: string;
    /** How far it is, from 0 to 1. Left out, nobody knows. */
    progress?: number;
    /** The shape it will have, such as `16 / 9`. */
    ratio?: string;
    /** It is ready, and the children take its place. */
    ready?: boolean;
    /** What was made. */
    children?: ReactNode;
  };

export function PlaceholderBase({
  label = "Making a picture",
  progress,
  ratio = "4 / 3",
  ready = false,
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  behind,
  ...props
}: PlaceholderBaseProps & {
  /** Shows through while it is made. */
  behind?: ReactNode;
}) {
  const still = useStill(motion);
  const part = progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <div
      {...props}
      aria-busy={!ready}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative w-full min-w-0 overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-panel) text-start text-sm",
      )}
      style={{ ...dress({ accent, theme, style }).style, aspectRatio: ratio }}
    >
      {ready ? (
        <div
          className={cn(
            "size-full [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover",
            !still && "transition-opacity duration-300 starting:opacity-0",
          )}
        >
          {children}
        </div>
      ) : (
        <>
          <Skeleton
            {...{ theme, motion, corners }}
            shape="block"
            label=""
            className="absolute inset-0 [&_span]:rounded-none"
          />
          {behind}
          <div className="absolute inset-x-3 bottom-3 flex min-w-0">
            <span className="flex min-w-0 items-center gap-2 rounded-(--btn-corner) border border-(--btn-line) bg-(--btn-panel) px-2.5 py-1 text-[0.8125rem] font-medium">
              <span className="truncate">{label}</span>
              {part !== undefined && (
                <span
                  role="progressbar"
                  aria-label={label}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={part}
                  className={cn("shrink-0 text-(--btn-muted)", fact)}
                >
                  {part}%
                </span>
              )}
            </span>
          </div>
        </>
      )}
      <span role="status" className="sr-only">
        {ready ? "Ready" : label}
      </span>
      <Outline />
    </div>
  );
}
