"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { dress, panel } from "./dress";

/** What every panel of settings takes. */
export type SettingCardProps = Omit<
  ComponentProps<"section">,
  "children" | "title" | "onChange" | "onSubmit" | "defaultValue"
> &
  Look & {
    /** What stands over it. */
    title?: ReactNode;
    /** A line under the title. */
    description?: ReactNode;
    /** A panel with a line around it, or without one for inside a Dialog. */
    variant?: "card" | "plain";
  };

/** A panel with a title, something at the end of it, and rows that reach both edges. */
export function SettingCard({
  title,
  description,
  variant = "card",
  name,
  end,
  said,
  foot,
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SettingCardProps & {
  /** What it is, for screen readers, when the title is not plain words. */
  name: string;
  /** Stands at the end of the title. */
  end?: ReactNode;
  /** Read out when it changes. */
  said?: string;
  /** Stands under a line at the foot. */
  foot?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      aria-label={typeof title === "string" ? title : name}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        variant === "card" ? cn(panel, "overflow-clip [--in:1.25rem]") : "[--in:0px]",
        "w-full min-w-0 text-start text-sm",
      )}
    >
      {(title || description || end) && (
        <header
          className={cn(
            "flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-(--in) pb-4",
            variant === "card" && "pt-4",
          )}
        >
          <div className="grid min-w-0 flex-1 basis-32 gap-0.5">
            {title && <h3 className="text-base font-semibold tracking-[-0.01em]">{title}</h3>}
            {description && <p className="text-[0.8125rem] text-pretty text-(--btn-muted)">{description}</p>}
          </div>
          {end && <div className="flex flex-wrap items-center gap-2">{end}</div>}
        </header>
      )}
      {children}
      {foot && (
        <footer className="flex flex-wrap items-center gap-2 border-t border-(--btn-line) px-(--in) py-3">
          {foot}
        </footer>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}

/** A row of a panel, with a line over it. */
export const settingRow = "border-t border-(--btn-line) px-(--in) py-3.5";
/** What a panel says when there is nothing in it. */
export const Nothing = ({ children }: { children: ReactNode }) => (
  <p className="border-t border-(--btn-line) px-(--in) py-10 text-center text-pretty text-(--btn-muted)">{children}</p>
);

/** Waits for a promise, and knows when it fails. What is not a promise is done at once. */
export function useAsk() {
  const [state, setState] = useState<"ready" | "busy" | "failed">("ready");
  async function ask<Answer>(run: () => Answer | Promise<Answer>, done?: (answer: Answer) => void) {
    try {
      const answer = run();
      if (!(answer instanceof Promise)) {
        setState("ready");
        return done?.(answer);
      }
      setState("busy");
      const late = await answer;
      setState("ready");
      done?.(late);
    } catch {
      setState("failed");
    }
  }
  return { busy: state === "busy", failed: state === "failed", ask, clear: () => setState("ready") };
}
