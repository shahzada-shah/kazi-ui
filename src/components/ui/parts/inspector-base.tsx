"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Input } from "../input";
import { RangeSlider } from "../range-slider";
import { Switch } from "../switch";
import { fact, lineInside, useStill } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { dress, panel } from "./dress";
import { Reveal } from "./reveal";
import { ScrubBase } from "./scrub-base";
import { ChevronRightIcon, UndoIcon } from "./signs";

export type PropertyValue = string | number | boolean;
type Shared = {
  /** Its name in the values. */ id: string;
  label: string;
  /** A line about it. */ hint?: string;
  disabled?: boolean;
};
export type Property = Shared &
  (
    | { kind: "number"; default: number; min?: number; max?: number; step?: number }
    | {
        kind: "slider";
        default: number;
        min?: number;
        max?: number;
        step?: number;
        /** Writes the number, such as `40%`. */ format?: (value: number) => string;
      }
    | { kind: "switch"; default: boolean }
    | { kind: "choice"; default: string; options: readonly (string | { value: string; label: string })[] }
    | { kind: "text"; default: string; placeholder?: string }
  );
export type PropertyGroup = { label: string; items: readonly Property[]; /** Starts folded in. */ folded?: boolean };
export type PropertyValues = Readonly<Record<string, PropertyValue>>;
export type InspectorBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "title"> &
  Look & {
    /** What can be set, in groups that fold. */
    groups?: readonly PropertyGroup[];
    /** What is set, when you keep it yourself. What is not in it has its default. */
    value?: PropertyValues;
    /** What is set at the start. */
    defaultValue?: PropertyValues;
    /** Runs on every change, with everything that is not at its default, and the name of what changed. */
    onValueChange?: (value: PropertyValues, id: string) => void;
    /** What it is about. */
    title?: string;
    /** The words on the buttons that put things back. */
    labels?: Partial<typeof words>;
  };

const words = { reset: "Put back", resetAll: "Put all back" };
const NONE: readonly PropertyGroup[] = [];
const EMPTY: PropertyValues = {};

export function InspectorBase({
  groups = NONE,
  value,
  defaultValue = EMPTY,
  onValueChange,
  title = "Properties",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  head,
  foot,
  keep,
  ...props
}: InspectorBaseProps & {
  /** Under the title. */
  head?: ReactNode;
  /** At the end. It gets everything, defaults too. */
  foot?: (all: PropertyValues) => ReactNode;
  /** Picks what shows. Then nothing is folded. */
  keep?: (item: Property, group: PropertyGroup) => boolean;
}) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [folded, setFolded] = useState<readonly string[]>(() =>
    groups.filter((group) => group.folded).map(({ label }) => label),
  );
  const [now, setNow] = useKept<PropertyValues>(value, defaultValue);
  const every = groups.flatMap(({ items }) => items);
  const read = (item: Property) => now[item.id] ?? item.default;
  const moved = every.filter((item) => read(item) !== item.default);
  const set = (item: Property, next: PropertyValue) => {
    const all: Record<string, PropertyValue> = { ...now };
    if (next === item.default) delete all[item.id];
    else all[item.id] = next;
    setNow(all);
    onValueChange?.(all, item.id);
  };
  const control = (item: Property) => {
    const shared = {
      ...looks,
      "aria-label": item.label,
      "aria-describedby": item.hint ? `${id}-${item.id}-hint` : undefined,
      disabled: item.disabled,
      size: "small",
    } as const;
    const current = read(item);
    if (item.kind === "switch")
      return <Switch {...shared} checked={Boolean(current)} onCheckedChange={(on) => set(item, on)} />;
    if (item.kind === "choice")
      return (
        <ChoiceMenu
          looks={looks}
          variant="outline"
          label={item.label}
          disabled={item.disabled}
          value={String(current)}
          choices={item.options.map((option) =>
            typeof option === "string" ? { value: option, label: option } : option,
          )}
          onChoose={(next) => set(item, next)}
        />
      );
    if (item.kind === "text")
      return (
        <Input
          {...shared}
          value={String(current)}
          placeholder={item.placeholder}
          onValueChange={(next) => set(item, String(next))}
        />
      );
    if (item.kind === "number")
      return (
        <ScrubBase
          {...shared}
          value={Number(current)}
          min={item.min}
          max={item.max}
          step={item.step}
          onValueChange={(next) => set(item, next)}
          className="w-28"
        />
      );
    return (
      <span className="flex w-full items-center gap-2.5">
        <RangeSlider
          {...shared}
          hideValue
          value={Number(current)}
          min={item.min}
          max={item.max}
          step={item.step}
          format={item.format}
          onValueChange={(next) => set(item, next)}
          className="flex-1"
        />
        <span aria-hidden className={cn("w-[5ch] shrink-0 text-end text-(--btn-muted)", fact)}>
          {(item.format ?? String)(Number(current))}
        </span>
      </span>
    );
  };
  const shown = groups
    .map((group) => ({ group, items: keep ? group.items.filter((item) => keep(item, group)) : group.items }))
    .filter(({ items }) => items.length > 0);
  return (
    <div
      role="group"
      aria-label={title}
      {...props}
      {...dress(
        { ...looks, className, style },
        panel,
        "@container w-full min-w-0 overflow-clip text-start text-[0.8125rem]",
      )}
    >
      <div className="flex min-h-11 items-center gap-2 ps-3.5 pe-2">
        <h3 className="min-w-0 flex-1 truncate text-sm font-semibold tracking-[-0.005em]">{title}</h3>
        {moved.length > 0 && (
          <Button
            {...looks}
            size="small"
            variant="quiet"
            onClick={() => {
              setNow(EMPTY);
              onValueChange?.(EMPTY, "");
            }}
          >
            {say.resetAll}
          </Button>
        )}
      </div>
      {head}
      {shown.map(({ group, items }, index) => {
        const open = Boolean(keep) || !folded.includes(group.label);
        const count = items.filter((item) => read(item) !== item.default).length;
        return (
          <section key={group.label} aria-labelledby={`${id}-group-${index}`} className="border-t border-(--btn-line)">
            <h4 className="m-0">
              <button
                type="button"
                id={`${id}-group-${index}`}
                aria-expanded={open}
                aria-controls={`${id}-items-${index}`}
                onClick={() =>
                  setFolded(open ? [...folded, group.label] : folded.filter((label) => label !== group.label))
                }
                className={cn(
                  "flex h-9 w-full cursor-pointer items-center gap-1.5 px-2.5 text-start font-medium transition-colors duration-150 hover:bg-(--btn-soft)",
                  lineInside,
                )}
              >
                <ChevronRightIcon
                  aria-hidden
                  className={cn(
                    "size-3.5 text-(--btn-muted) rtl:-scale-x-100",
                    !still && "transition-[rotate] duration-200",
                    open && "rotate-90 rtl:-rotate-90",
                  )}
                />
                <span className="flex-1 truncate">{group.label}</span>
                {!open && count > 0 && <span className={cn("text-(--btn-muted)", fact)}>{count} changed</span>}
              </button>
            </h4>
            <Reveal id={`${id}-items-${index}`} open={open} still={still}>
              <div className="grid gap-1 pb-2.5">
                {items.map((item) => {
                  const off = read(item) !== item.default;
                  return (
                    <div
                      key={item.id}
                      className="grid min-h-9 grid-cols-[minmax(0,2fr)_minmax(0,3fr)_1.75rem] items-center gap-x-2 ps-7.5 pe-2"
                    >
                      <div className="min-w-0">
                        <span
                          className={cn("block truncate", !off && "text-(--btn-muted)", item.disabled && "opacity-50")}
                        >
                          {item.label}
                        </span>
                        {item.hint && (
                          <span
                            id={`${id}-${item.id}-hint`}
                            className="block text-[0.75rem] leading-snug text-pretty text-(--btn-muted)"
                          >
                            {item.hint}
                          </span>
                        )}
                      </div>
                      <div className="flex min-w-0 items-center justify-end">{control(item)}</div>
                      {off && !item.disabled ? (
                        <button
                          type="button"
                          aria-label={`${say.reset} ${item.label}`}
                          onClick={(event) => {
                            // The button goes, so the focus goes to what it put back.
                            event.currentTarget.previousElementSibling
                              ?.querySelector<HTMLElement>("input, button")
                              ?.focus();
                            set(item, item.default);
                          }}
                          className={cn(
                            "grid size-7 cursor-pointer place-items-center rounded-full text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-tone)",
                            lineInside,
                          )}
                        >
                          <UndoIcon className="size-3.5" />
                        </button>
                      ) : (
                        <span />
                      )}
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </section>
        );
      })}
      {shown.length === 0 && (
        <p className="border-t border-(--btn-line) px-4 py-6 text-center text-(--btn-muted)">
          {keep && groups.length ? "Nothing is called that" : "Nothing to set"}
        </p>
      )}
      {foot?.(Object.fromEntries(every.map((item) => [item.id, read(item)])))}
    </div>
  );
}
