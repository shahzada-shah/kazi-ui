"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "./button";
import { useStill } from "./parts/button-parts";
import type { ButtonSize, ButtonVariant } from "./parts/button-props";
import { focusFirst } from "./parts/popup";
import { PlusIcon } from "./parts/signs";
import { dress } from "./parts/dress";
import { Tooltip } from "./tooltip";

export type SpeedDialAction = {
  /** What it does. It names the button, and shows beside it under the pointer. */
  label: string;
  icon: ReactNode;
  onPress?: () => void;
  /** Makes it a link. */
  href?: string;
  disabled?: boolean;
};

export type SpeedDialProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Three to six things to do. The first one is closest to the button. */
    actions?: readonly SpeedDialAction[];
    /** What the button is called, for screen readers. */
    label?: string;
    /** The icon on it. It makes an eighth of a turn when it opens, so a plus becomes a cross. */
    icon?: ReactNode;
    /** How the button looks. */
    variant?: ButtonVariant;
    /** How large it is. */
    size?: ButtonSize;
    /** Stays in the corner of the screen, or where you put it. */
    placement?: "corner" | "inline";
    /** Whether it is open, when you keep that yourself. */
    open?: boolean;
    /** Runs when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
  };

export function SpeedDial({
  actions = [],
  label = "Actions",
  icon,
  variant = "solid",
  size = "large",
  placement = "corner",
  open: given,
  onOpenChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SpeedDialProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [kept, setKept] = useState(false);
  const open = given ?? kept;
  const still = useStill(motion);
  const set = (next: boolean, back = false) => {
    setKept(next);
    onOpenChange?.(next);
    if (back) focusFirst(box.current?.querySelector<HTMLElement>("[data-dial]") ?? null);
  };
  const close = useRef(() => {});
  useEffect(() => void (close.current = () => set(false)));
  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => !box.current?.contains(event.target as Node) && close.current();
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("focusin", away);
    };
  }, [open]);
  return (
    <div
      {...props}
      ref={box}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          set(false, true);
        }
        if (event.key === "ArrowUp" && (event.target as HTMLElement).hasAttribute("data-dial")) {
          event.preventDefault();
          event.stopPropagation();
          if (!open) set(true);
          requestAnimationFrame(() =>
            [...(list.current?.querySelectorAll<HTMLElement>("[data-item]:not(:disabled)") ?? [])].at(-1)?.focus(),
          );
        }
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative z-30 w-fit",
        placement === "corner" && "fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))]",
      )}
    >
      {/* The first one is the last on the page, so it is closest to the button. */}
      <div
        ref={list}
        id={id}
        role="group"
        aria-label={label}
        inert={!open}
        onKeyDown={rove}
        className={cn(
          "absolute inset-x-0 bottom-full flex flex-col items-center gap-2 pb-3",
          !open && "invisible",
          !still && "transition-[visibility] duration-200",
        )}
      >
        {actions
          .map((action, index) => ({ action, index }))
          .reverse()
          .map(({ action, index }) => (
            <span
              key={index}
              className={cn(
                "inline-flex",
                !still && "transition-[opacity,translate,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                !open && "translate-y-2 scale-90 opacity-0",
              )}
              style={still ? undefined : { transitionDelay: `${open ? index * 30 : 0}ms` }}
            >
              <Tooltip text={action.label} {...{ accent, theme, motion, corners }}>
                <Button
                  data-item={index}
                  variant="outline"
                  size={size === "large" ? "medium" : "small"}
                  icon={action.icon}
                  aria-label={action.label}
                  href={action.href}
                  disabled={action.disabled}
                  onClick={() => {
                    action.onPress?.();
                    set(false, true);
                  }}
                />
              </Tooltip>
            </span>
          ))}
      </div>
      <Button
        data-dial=""
        {...{ accent, theme, motion, corners, variant, size }}
        icon={
          <span
            className={cn(
              "flex",
              !still && "transition-[rotate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open && "rotate-45",
            )}
          >
            {icon ?? <PlusIcon />}
          </span>
        }
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => set(!open)}
      />
    </div>
  );
}
