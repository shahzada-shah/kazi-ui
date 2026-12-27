"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./parts/button-parts";
import { CopyButton } from "./parts/copy-button";
import { dress, panel } from "./parts/dress";
import { ImageIcon } from "./parts/signs";

export type MediaDetail = { label: string; value: string | number };
export type MediaDetailsProps = Omit<ComponentProps<"section">, "children" | "title"> &
  Look & {
    /** What it is called. */
    title?: ReactNode;
    /** The address of a small picture of it. */
    picture?: string;
    /** What the picture shows, for screen readers. */
    alt?: string;
    /** The words it was made from. */
    prompt?: string;
    /** The settings it was made with, in order. */
    details?: readonly MediaDetail[];
    /** Something at the end, such as buttons. */
    end?: ReactNode;
    /** In a panel, or without one for inside of a Dialog. */
    variant?: "card" | "plain";
    /** The words on the small parts. */
    labels?: { prompt?: string; copy?: string; copyAll?: string };
  };

const NONE: readonly MediaDetail[] = [];

export function MediaDetails({
  title = "How it was made",
  picture,
  alt = "",
  prompt,
  details = NONE,
  end,
  variant = "card",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: MediaDetailsProps) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const say = { prompt: "Prompt", copy: "Copy", copyAll: "Copy all", ...labels };
  const all = [...(prompt ? [{ label: say.prompt, value: prompt }] : []), ...details];
  const copy = (label: string, value: string) => (
    <CopyButton
      {...looks}
      value={value}
      label={`${say.copy} ${label.toLowerCase()}`}
      className="-my-1.5 -me-2 text-(--btn-muted) hover:text-(--btn-tone)"
    />
  );
  return (
    <section
      aria-labelledby={`${id}-name`}
      {...props}
      {...dress(
        { ...looks, className, style },
        variant === "card" && cn(panel, "p-4"),
        "@container w-full min-w-0 text-start text-sm",
      )}
    >
      <div className="grid gap-4 @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid min-h-24 place-items-center overflow-clip rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-soft) text-(--btn-muted) @md:self-start">
          {picture ? (
            <img src={picture} alt={alt} className="block max-h-80 w-full object-cover" />
          ) : (
            <ImageIcon aria-hidden className="size-5" />
          )}
        </div>
        <div className="grid min-w-0 content-start gap-3">
          <header className="flex min-h-8 items-center justify-between gap-3">
            <h3 id={`${id}-name`} className="min-w-0 truncate text-[0.9375rem] font-semibold tracking-[-0.01em]">
              {title}
            </h3>
            {all.length > 1 && (
              <CopyButton
                {...looks}
                variant="soft"
                value={all.map(({ label, value }) => `${label}: ${value}`).join("\n")}
              >
                {say.copyAll}
              </CopyButton>
            )}
          </header>
          {prompt && (
            <div className="grid gap-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[0.8125rem] text-(--btn-muted)">{say.prompt}</span>
                {copy(say.prompt, prompt)}
              </div>
              <p className="leading-relaxed text-pretty wrap-anywhere">{prompt}</p>
            </div>
          )}
          {details.length > 0 && (
            <dl className="m-0">
              {details.map(({ label, value }) => (
                <div key={label} className="flex items-center gap-3 border-t border-(--btn-line) py-2.5">
                  <dt className="w-24 shrink-0 text-(--btn-muted)">{label}</dt>
                  <dd className="m-0 flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className={cn("min-w-0 wrap-anywhere", fact, "text-[0.8125rem]")}>{value}</span>
                    {copy(label, String(value))}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {all.length === 0 && <p className="py-6 text-center text-(--btn-muted)">Nothing is known about it</p>}
          {end && <div className="flex flex-wrap gap-2">{end}</div>}
        </div>
      </div>
    </section>
  );
}
