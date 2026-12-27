"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { CloseButton } from "./close-button";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type BannerProps = ComponentProps<"section"> &
  Look & {
    /** What it says, in one line if it can. */
    children?: ReactNode;
    /** A small icon or a Badge before the words. */
    icon?: ReactNode;
    /** Something to press, such as a small Button or a link. */
    action?: ReactNode;
    /** Where it stays on the screen. `inline` leaves it where you put it. */
    placement?: "top" | "bottom" | "inline";
    /** A quiet surface, or ink that stands out from the page. */
    variant?: "surface" | "ink";
    /** Whether it shows, when you keep that yourself. */
    open?: boolean;
    /** Whether it shows at the start. */
    defaultOpen?: boolean;
    /** Runs when someone puts it away. */
    onOpenChange?: (open: boolean) => void;
    /** Leaves out the cross, for something people have to know. */
    locked?: boolean;
    /** What the cross is called, for screen readers. */
    closeLabel?: string;
    /** What it is, for screen readers. */
    label?: string;
  };

const places = {
  top: "fixed inset-x-0 top-0 z-40 border-b pt-[max(0.5rem,env(safe-area-inset-top))]",
  bottom: "fixed inset-x-0 bottom-0 z-40 border-t pb-[max(0.5rem,env(safe-area-inset-bottom))]",
  inline: "relative rounded-[min(0.75rem,var(--btn-corner))] border",
};
const OUT = 240;

export function Banner({
  children,
  icon,
  action,
  placement = "top",
  variant = "surface",
  open: given,
  defaultOpen = true,
  onOpenChange,
  locked = false,
  closeLabel = "Dismiss",
  label = "Announcement",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BannerProps) {
  const [kept, setKept] = useState(defaultOpen);
  const open = given ?? kept;
  // It stays a moment longer, to move out.
  const [there, setThere] = useState(open);
  if (open && !there) setThere(true);
  const still = useStill(motion);
  useEffect(() => {
    if (open || !there) return;
    const timer = setTimeout(() => setThere(false), still ? 0 : OUT);
    return () => clearTimeout(timer);
  }, [open, there, still]);
  if (!there) return null;

  const ink = variant === "ink";
  return (
    <section
      aria-label={label}
      {...props}
      inert={!open}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-auto px-3 py-2 text-sm",
        places[placement],
        ink ? "border-transparent bg-(--btn-solid) text-(--btn-on)" : "border-(--btn-line) bg-(--btn-panel)",
        !still && "transition-[opacity,translate] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0",
        !open &&
          cn(
            "opacity-0",
            !still && placement !== "inline" && (placement === "top" ? "-translate-y-full" : "translate-y-full"),
          ),
      )}
    >
      <div className="mx-auto flex w-full max-w-[80rem] items-center gap-3">
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2",
            placement !== "inline" && "justify-center",
            placement !== "inline" && !locked && "sm:ps-9",
          )}
        >
          {icon && (
            <span aria-hidden className={cn("flex shrink-0 [&>svg]:size-4", !ink && "text-(--btn-muted)")}>
              {icon}
            </span>
          )}
          <div className="min-w-0 leading-normal text-pretty">{children}</div>
          {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
        </div>
        {!locked && (
          <CloseButton
            size="small"
            variant="quiet"
            label={closeLabel}
            className={cn(
              ink &&
                "text-(--btn-on) opacity-75 hover:bg-[color-mix(in_srgb,var(--btn-on)_14%,transparent)] hover:text-(--btn-on) hover:opacity-100",
            )}
            style={ink ? ({ "--btn-tone": "var(--btn-on)" } as React.CSSProperties) : undefined}
            onClose={() => {
              setKept(false);
              onOpenChange?.(false);
            }}
          />
        )}
      </div>
    </section>
  );
}
