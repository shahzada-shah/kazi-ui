"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { buttonColors, divider, groupCorners, groupShape, lineInside, segment, useStill } from "./button-parts";
import type { ToggleGroupBaseProps, ToggleItem, ToggleMode, ToggleValue } from "./toggle-props";

// The track is a step darker than the page already.
const onTrack = { "--btn-on-soft": "color-mix(in srgb, var(--btn-tone) 11%, transparent)" } as CSSProperties;
const NO_ITEMS: readonly ToggleItem[] = [];

export const readItems = (items: ToggleGroupBaseProps<ToggleMode>["items"] = NO_ITEMS) =>
  items.map((entry) => {
    const item: ToggleItem = typeof entry === "string" ? { label: entry } : entry;
    return { ...item, value: item.value ?? item.label };
  });

/** Keeps what is picked, or follows the value it is given. */
export function usePicked<Mode extends ToggleMode>({
  mode,
  value,
  defaultValue,
  onValueChange,
  max,
}: Pick<ToggleGroupBaseProps<Mode>, "mode" | "value" | "defaultValue" | "onValueChange" | "max">) {
  const several = mode === "multiple";
  const [kept, setKept] = useState<string | string[] | null>(defaultValue ?? (several ? [] : null));
  const saved: string | string[] | null = value === undefined ? kept : value;
  const picked = Array.isArray(saved) ? saved : saved ? [saved] : [];
  return {
    several,
    picked,
    full: several && max !== undefined && picked.length >= max,
    pick(next: string[]) {
      const made = several ? next : (next[0] ?? null);
      setKept(made);
      onValueChange?.(made as ToggleValue<Mode>);
    },
  };
}

export function ToggleGroupBase<Mode extends ToggleMode = "single">({
  label,
  items,
  mode,
  value,
  defaultValue,
  onValueChange,
  iconOnly = false,
  clearable = false,
  max,
  variant = "soft",
  fill = "soft",
  size = "medium",
  vertical = false,
  stretch = false,
  name,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  itemProps,
  ...props
}: ToggleGroupBaseProps<Mode> & {
  /** Adds to a button, for a group that can be used in another way too. */
  itemProps?: (value: string) => HTMLAttributes<HTMLButtonElement>;
}) {
  const { several, picked, full, pick } = usePicked({ mode, value, defaultValue, onValueChange, max });
  const list = readItems(items);
  const still = useStill(motion);
  // One of a set that always has one is a radio button. Anything that can be let go again is a toggle.
  const radio = !several && !clearable;
  const box = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState<string | null>(null);
  const isOff = (item: (typeof list)[number]) =>
    disabled || Boolean(item.disabled) || (full && !picked.includes(item.value));
  const usable = list.filter((item) => !isOff(item)).map((item) => item.value);
  /** The one Tab goes to. The arrows do the rest. */
  const stop = [radio ? undefined : reached, picked[0], usable[0]].find((each) => each && usable.includes(each));
  const only = several ? undefined : picked[0];

  // The mark slides from the last one picked to this one.
  const last = useRef(only);
  useLayoutEffect(() => {
    const before = last.current;
    last.current = only;
    if (still || !before || !only || before === only) return;
    const find = (value: string) => box.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(value)}"]`);
    const [from, to] = [find(before), find(only)];
    if (!from || !to) return;
    to.querySelector("[data-mark]")?.animate(
      [
        {
          translate: `${from.offsetLeft - to.offsetLeft}px ${from.offsetTop - to.offsetTop}px`,
          width: `${from.offsetWidth}px`,
          height: `${from.offsetHeight}px`,
        },
        { translate: "0", width: `${to.offsetWidth}px`, height: `${to.offsetHeight}px` },
      ],
      { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [only, still]);

  function press(value: string) {
    if (!picked.includes(value)) return pick(several ? [...picked, value] : [value]);
    if (several || clearable) pick(picked.filter((each) => each !== value));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = rove(event);
    if (!next) return;
    setReached(next);
    if (radio && next !== only) pick([next]);
  }

  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  return (
    <div
      ref={box}
      role={radio ? "radiogroup" : "group"}
      aria-label={label}
      aria-orientation={radio && vertical ? "vertical" : undefined}
      onKeyDown={onKeyDown}
      {...attributes}
      className={cn(
        "relative",
        groupShape({ variant, size, vertical }),
        stretch && "flex w-full",
        motion && "moves",
        className,
      )}
      style={{
        ...buttonColors(Boolean(theme), Boolean(accent)),
        ...onTrack,
        ...groupCorners(vertical),
        ...accented,
        ...style,
      }}
      {...props}
    >
      {list.map((item, index) => {
        const on = picked.includes(item.value);
        const beside = (step: number) =>
          several && on && Boolean(list[index + step]) && picked.includes(list[index + step].value);
        const bare = iconOnly && item.icon;
        return (
          <button
            key={item.value}
            type="button"
            role={radio ? "radio" : undefined}
            aria-checked={radio ? on : undefined}
            aria-pressed={radio ? undefined : on}
            aria-label={bare ? item.label : undefined}
            data-item={item.value}
            tabIndex={item.value === stop ? 0 : -1}
            disabled={isOff(item)}
            onFocus={() => setReached(item.value)}
            onClick={() => press(item.value)}
            {...itemProps?.(item.value)}
            className={cn(
              "moves inline-flex items-center justify-center gap-[0.5em] whitespace-nowrap select-none disabled:cursor-default disabled:opacity-45 [&_svg]:size-[1.15em] [&_svg]:shrink-0",
              divider({ variant, vertical }),
              segment(variant),
              lineInside,
              "rounded-(--btn-corner-in)",
              "h-(--item)",
              vertical && !bare && "justify-start",
              bare ? (vertical ? "px-[calc((var(--item)-1.15em)/2)]" : "w-(--item)") : "px-[calc(var(--pad)*0.85)]",
              stretch && "min-w-0 flex-1 px-2",
              !on && "text-(--btn-muted) hover:text-(--btn-tone)",
              on &&
                (fill === "solid"
                  ? "z-1 text-(--btn-on) hover:bg-transparent hover:text-(--btn-on)"
                  : "z-1 text-(--btn-tone) hover:bg-transparent"),
            )}
          >
            {/* Two that touch become one shape. */}
            <span
              data-mark=""
              aria-hidden
              className={cn(
                "absolute top-0 left-0 size-full rounded-[inherit]",
                fill === "solid" ? "bg-(--btn-solid)" : "bg-(--btn-on-soft)",
                several
                  ? cn("opacity-0", !still && "transition-[opacity,border-radius] duration-200", on && "opacity-100")
                  : !on && "hidden",
                beside(-1) && (vertical ? "rounded-t-none" : "rounded-s-none"),
                beside(1) && (vertical ? "rounded-b-none" : "rounded-e-none"),
              )}
            />
            {item.icon && (
              <span aria-hidden className="relative flex">
                {item.icon}
              </span>
            )}
            {!bare && <span className="relative truncate">{item.label}</span>}
            {item.detail && (
              <span className="relative text-[0.92em] font-normal tabular-nums opacity-65">{item.detail}</span>
            )}
          </button>
        );
      })}
      {name &&
        (several ? (
          picked.map((each) => <input key={each} type="hidden" name={name} value={each} />)
        ) : (
          <input type="hidden" name={name} value={picked[0] ?? ""} />
        ))}
    </div>
  );
}
