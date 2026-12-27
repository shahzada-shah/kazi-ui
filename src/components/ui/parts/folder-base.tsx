"use client";

import type { ComponentProps, DragEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineAround } from "./choice-parts";
import { fact, useStill } from "./button-parts";
import { dress } from "./dress";
import { FileTextIcon } from "./signs";

export type FolderFile = {
  /** What it is called. */ name: string;
  /** A small picture of it. */ picture?: string;
  /** A sign for one without a picture. */ icon?: ReactNode;
  /** How large it is, or when it changed. */ detail?: string;
};
export type FolderBaseProps = Omit<ComponentProps<"div">, "children" | "onDrop"> &
  Look & {
    /** What it is called. */
    name?: string;
    /** What is in it. The first three look out of it. */
    files?: readonly FolderFile[];
    /** How many there are, when you do not give all of them. */
    count?: number;
    /** Writes that number. */
    countLabel?: (count: number) => string;
    /** Makes it a link. */
    href?: string;
    /** Makes it a button. */
    onOpen?: () => void;
    /** How wide it is. */
    size?: "small" | "medium" | "large";
    disabled?: boolean;
  };

const NONE: readonly FolderFile[] = [];
const widths = { small: "w-32 text-[0.8125rem]", medium: "w-44 text-sm", large: "w-56 text-[0.9375rem]" };
/* Where each sheet rests, and where it goes when someone looks. The one in the middle stands highest. */
const rest = ["-translate-x-[6%] -rotate-3", "translate-x-[5%] rotate-2", "translate-y-[4%]"];
const fanned = [
  "group-data-open/folder:-translate-x-[34%] group-data-open/folder:-translate-y-[16%] group-data-open/folder:-rotate-9 group-hover/folder:-translate-x-[34%] group-hover/folder:-translate-y-[16%] group-hover/folder:-rotate-9 group-has-focus-visible/folder:-translate-x-[34%] group-has-focus-visible/folder:-translate-y-[16%] group-has-focus-visible/folder:-rotate-9",
  "group-data-open/folder:translate-x-[34%] group-data-open/folder:-translate-y-[16%] group-data-open/folder:rotate-9 group-hover/folder:translate-x-[34%] group-hover/folder:-translate-y-[16%] group-hover/folder:rotate-9 group-has-focus-visible/folder:translate-x-[34%] group-has-focus-visible/folder:-translate-y-[16%] group-has-focus-visible/folder:rotate-9",
  "group-data-open/folder:-translate-y-[26%] group-hover/folder:-translate-y-[26%] group-has-focus-visible/folder:-translate-y-[26%]",
];

export function FolderBase({
  name = "Folder",
  files = NONE,
  count = files.length,
  countLabel = (many) => (many === 0 ? "Empty" : many === 1 ? "1 file" : `${many} files`),
  href,
  onOpen,
  size = "medium",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  open,
  front,
  drop,
  ...props
}: FolderBaseProps & {
  /** Keeps the sheets out. */
  open?: boolean;
  /** Stands on the front of the folder. It can be pressed on its own. */
  front?: ReactNode;
  drop?: Pick<ComponentProps<"div">, "onDragEnter" | "onDragLeave"> & {
    onDragOver: (event: DragEvent<HTMLDivElement>) => void;
    onDrop: (event: DragEvent<HTMLDivElement>) => void;
  };
}) {
  const still = useStill(motion);
  const sheets = files.slice(0, 3);
  // One sheet stands in the middle. Two and three share the room.
  const spots = sheets.length === 1 ? [2] : [0, 1, 2];
  const words = (
    <>
      <span className="block truncate font-medium">{name}</span>
      <span className={cn("block truncate text-(--btn-muted)", fact)}>{countLabel(count)}</span>
    </>
  );
  const over = "after:absolute after:inset-0 after:z-3 text-inherit no-underline outline-none";
  return (
    <div
      {...props}
      {...drop}
      data-open={open || undefined}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "group/folder relative max-w-full min-w-0 rounded-[min(0.75rem,var(--btn-corner))] text-start",
        widths[size],
        lineAround,
        disabled && "opacity-50",
      )}
    >
      <div aria-hidden className="relative aspect-[4/3] w-full">
        {/* The back, with its tab. */}
        <div className="absolute inset-x-0 top-[14%] bottom-0 rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-well)" />
        <div className="absolute start-0 top-[6%] h-[16%] w-[38%] rounded-t-[min(0.625rem,var(--btn-corner))] border border-b-0 border-(--btn-line) bg-(--btn-well)" />
        {/* The sheets can rise over the top, and never show under the folder. */}
        <div className="absolute inset-0 [clip-path:inset(-60%_-60%_4px_-60%)]">
          {sheets.map((file, index) => (
            <div
              key={index}
              className={cn(
                "absolute inset-x-[22%] top-[20%] aspect-[4/5] overflow-clip rounded-[min(0.375rem,var(--btn-corner))] border border-(--btn-faint) bg-(--btn-panel)",
                rest[spots[index]],
                !disabled && count > 0 && fanned[spots[index]],
                !still && "transition-[translate,rotate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
            >
              {file.picture ? (
                <img src={file.picture} alt="" draggable={false} className="size-full object-cover" />
              ) : (
                <span className="grid h-full content-start gap-1 p-[12%] text-(--btn-muted) [&_svg]:size-4">
                  {file.icon ?? <FileTextIcon />}
                  <span className="mt-1 h-px w-full bg-(--btn-line)" />
                  <span className="mt-0.5 h-px w-4/5 bg-(--btn-line)" />
                  <span className="mt-0.5 h-px w-full bg-(--btn-line)" />
                </span>
              )}
            </div>
          ))}
        </div>
        {/* The front covers the lower half of the sheets. */}
        <div className="absolute inset-x-0 top-[46%] bottom-0 rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-shell)" />
      </div>
      <div className="absolute inset-x-0 bottom-0 z-2 flex items-end gap-1 p-2.5">
        <div className="min-w-0 flex-1 leading-snug">
          {disabled ? (
            words
          ) : href ? (
            <a href={href} className={cn("block", over)}>
              {words}
            </a>
          ) : onOpen ? (
            <button type="button" onClick={onOpen} className={cn("block w-full cursor-pointer text-start", over)}>
              {words}
            </button>
          ) : (
            words
          )}
        </div>
        {front && <div className="relative z-4 shrink-0">{front}</div>}
      </div>
    </div>
  );
}
