"use client";

import { useId, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { edged, fact, line, Spinner, useStill } from "./button-parts";
import type { ButtonSize, Tone } from "./button-props";
import { Reveal } from "./reveal";
import { ChevronDownIcon } from "./signs";
import { dress, toneText } from "./dress";

export type PillBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What is going on, in a few words. */
    status?: string;
    /** What kind of news it is. The words say it too, never the color alone. */
    tone?: Tone;
    /** Something is still running. A ring takes the place of the dot. */
    busy?: boolean;
    /** Takes the place of the dot. */
    icon?: ReactNode;
    /** A few quiet letters at the end, such as a time. */
    detail?: ReactNode;
    /** More about it. The pill then opens. */
    children?: ReactNode;
    /** Whether it is open, when you keep it yourself. */
    open?: boolean;
    /** Open at the start. */
    defaultOpen?: boolean;
    /** Called when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** How large it is. */
    size?: ButtonSize;
  };

const sizes = {
  small: "text-[0.75rem] [--bar:1.75rem] [--wide:15rem]",
  medium: "text-[0.8125rem] [--bar:2.125rem] [--wide:18rem]",
  large: "text-sm [--bar:2.5rem] [--wide:20rem]",
};

export function PillBase({
  status = "Everything is running",
  tone = "info",
  busy = false,
  icon,
  detail,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  end,
  ...props
}: PillBaseProps & {
  /** Stands beside the words, outside the button that opens it. */
  end?: ReactNode;
}) {
  const id = useId();
  const [isOpen, setOpen] = useKept(open, defaultOpen, onOpenChange);
  const still = useStill(motion);
  const opens = Boolean(children);
  const shown = opens && isOpen;
  const inside = (
    <>
      <span
        aria-hidden
        className={cn("flex size-4 shrink-0 items-center justify-center [&_svg]:size-4", toneText[tone])}
      >
        {busy ? <Spinner /> : (icon ?? <span className="size-2 rounded-full bg-current" />)}
      </span>
      <span role={opens ? undefined : "status"} className="min-w-0 truncate font-medium">
        {status}
      </span>
      {detail !== undefined && <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{detail}</span>}
      {opens && (
        <ChevronDownIcon
          className={cn(
            "ms-auto size-3.5 shrink-0 text-(--btn-muted)",
            !still && "transition-[rotate] duration-200",
            shown && "rotate-180",
          )}
        />
      )}
    </>
  );
  const row = "flex h-(--bar) min-w-0 flex-1 items-center gap-2 px-3 text-start";
  return (
    <div
      {...props}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        props.onKeyDown?.(event);
        if (event.key !== "Escape" || !shown || event.defaultPrevented) return;
        event.stopPropagation();
        setOpen(false);
        event.currentTarget.querySelector<HTMLElement>("[aria-expanded]")?.focus();
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        edged,
        "inline-block w-fit max-w-full min-w-0 overflow-clip rounded-[min(calc(var(--bar)/2+1px),var(--btn-corner))] align-top [--fill:var(--btn-panel)]",
        sizes[size],
      )}
    >
      <div className="flex items-center">
        {opens ? (
          <button
            type="button"
            aria-expanded={shown}
            aria-controls={id}
            onClick={() => setOpen(!shown)}
            className={cn(row, "cursor-pointer rounded-[inherit]", line, "focus-visible:-outline-offset-3!")}
          >
            {inside}
          </button>
        ) : (
          <div className={row}>{inside}</div>
        )}
        {end}
      </div>
      {opens && (
        <span role="status" className="sr-only">
          {status}
        </span>
      )}
      {opens && (
        // The words keep their width, so they do not move while it grows.
        <div
          className={cn("max-w-full", !still && "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]")}
          style={{ width: shown ? "var(--wide)" : 0 }}
        >
          <Reveal id={id} open={shown} still={still} className="w-(--wide) max-w-[calc(100vw-2rem)]">
            <div className="px-3 pt-0.5 pb-3 leading-normal text-pretty text-(--btn-muted)">{children}</div>
          </Reveal>
        </div>
      )}
    </div>
  );
}
