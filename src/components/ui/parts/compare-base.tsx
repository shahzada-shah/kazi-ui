"use client";

import type { ComponentProps, ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { MoveHorizontalIcon } from "./marks";
import { Outline } from "./shaped";
import { dress } from "./dress";

export type CompareBaseProps = Omit<ComponentProps<"figure">, "children" | "defaultValue"> &
  Look & {
    /** The picture before: its address, or an element of your own. */
    before?: ReactNode;
    /** The picture after. */
    after?: ReactNode;
    /** What the pictures show, for people who cannot see them. */
    beforeAlt?: string;
    /** What the second picture shows. */
    afterAlt?: string;
    /** The words on the pictures. */
    labels?: readonly [before: string, after: string];
    /** Leaves out the words in the corners. */
    hideLabels?: boolean;
    /** How much of the first one shows, from 0 to 100, when you keep it yourself. */
    value?: number;
    /** Where the line is at the start, from 0 to 100. */
    defaultValue?: number;
    /** Called with where the line is, as it moves. */
    onValueChange?: (value: number) => void;
    /** Their shape, such as `16 / 9`. */
    ratio?: string;
    /** A line under them. */
    caption?: ReactNode;
  };

const fill = "absolute inset-0 [&>*]:block [&>*]:size-full [&>*]:object-cover";
const tag =
  "pointer-events-none absolute rounded-(--btn-corner) border border-(--btn-line) bg-(--btn-panel) px-2 py-0.5 text-[0.75rem] font-medium transition-opacity duration-150";

export function CompareBase({
  before,
  after,
  beforeAlt = "",
  afterAlt = "",
  labels = ["Before", "After"],
  hideLabels = false,
  value,
  defaultValue = 50,
  onValueChange,
  ratio = "16 / 9",
  caption,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  down = false,
  over,
  ...props
}: CompareBaseProps & {
  /** The line lies down, and moves up and down. */
  down?: boolean;
  /** Stands over the pictures, within reach. */
  over?: ReactNode;
}) {
  const [at, setAt] = useKept(value, defaultValue, onValueChange);
  const picture = (it: ReactNode, alt: string) =>
    typeof it === "string" ? <img src={it} alt={alt} draggable={false} decoding="async" /> : it;
  return (
    <figure
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "m-0 w-full min-w-0 text-start")}
    >
      <div
        className="relative isolate overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) select-none"
        style={{ aspectRatio: ratio }}
      >
        <div className={fill}>{picture(after, afterAlt)}</div>
        <div
          className={cn(fill, !down && "rtl:-scale-x-100 rtl:[&>*]:-scale-x-100")}
          style={{ clipPath: down ? `inset(0 0 ${100 - at}% 0)` : `inset(0 ${100 - at}% 0 0)` }}
        >
          {picture(before, beforeAlt)}
        </div>
        {!hideLabels && (
          <>
            <span aria-hidden className={cn(tag, "start-3 top-3", at < 18 && "opacity-0")}>
              {labels[0]}
            </span>
            <span aria-hidden className={cn(tag, down ? "start-3 bottom-3" : "end-3 top-3", at > 82 && "opacity-0")}>
              {labels[1]}
            </span>
          </>
        )}
        <input
          type="range"
          aria-label={`How much of ${labels[0].toLowerCase()} shows`}
          aria-orientation={down ? "vertical" : undefined}
          aria-valuetext={`${Math.round(at)}% ${labels[0].toLowerCase()}, ${Math.round(100 - at)}% ${labels[1].toLowerCase()}`}
          min={0}
          max={100}
          value={at}
          onChange={(event) => setAt(Number(event.target.value))}
          className={cn(
            "peer absolute inset-0 z-1 m-0 size-full appearance-none opacity-0",
            down ? "cursor-row-resize touch-pan-x [writing-mode:vertical-lr]" : "cursor-col-resize touch-pan-y",
          )}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute z-2 grid place-items-center bg-(--btn-panel) peer-focus-visible:[&>span]:outline-1 peer-focus-visible:[&>span]:outline-offset-2 peer-focus-visible:[&>span]:outline-solid",
            down ? "inset-x-0 h-0.5 -translate-y-1/2" : "inset-y-0 w-0.5 -translate-x-1/2 rtl:translate-x-1/2",
          )}
          style={down ? { top: `${at}%` } : { insetInlineStart: `${at}%` }}
        >
          <span className="absolute grid size-8 place-items-center rounded-full border border-(--btn-line) bg-(--btn-panel) text-(--btn-text) outline-(--btn-panel)">
            <MoveHorizontalIcon className={cn("size-4", down && "rotate-90")} />
          </span>
        </span>
        {over}
        <Outline />
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
