"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { useFormReset } from "@/hooks/use-form-reset";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { edged, fact, outlined } from "./button-parts";
import { typed } from "./field-parts";
import { Framed, noteId, type FramedProps } from "./framed";
import { MinusIcon, PlusIcon } from "./signs";

export type DurationUnit = "days" | "hours" | "minutes" | "seconds";
export type DurationBaseProps = FramedProps & {
  /** How long, in seconds, when you keep it yourself. */
  value?: number;
  /** How long at the start, in seconds. */
  defaultValue?: number;
  /** Runs on every change, with all of it in seconds. */
  onValueChange?: (seconds: number) => void;
  /** The parts to fill in. */
  units?: readonly DurationUnit[];
  /** The shortest, in seconds. */
  min?: number;
  /** The longest, in seconds. */
  max?: number;
  /** How much one step changes the smallest part. */
  step?: number;
  /** Lengths to pick with one press, in seconds. */
  quick?: readonly number[];
  /** The name of the value in a form. It is sent in seconds. */
  name?: string;
};

export const unitSizes: Record<DurationUnit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };
const order: DurationUnit[] = ["days", "hours", "minutes", "seconds"];

/** `5400` as "1h 30m". */
export function shortTime(seconds: number) {
  let left = Math.abs(Math.round(seconds));
  const parts = order.flatMap((unit) => {
    const count = Math.floor(left / unitSizes[unit]);
    left -= count * unitSizes[unit];
    return count ? `${count}${unit[0]}` : [];
  });
  return parts.join(" ") || "0m";
}
/** The same in full, for screen readers. */
export function longTime(seconds: number) {
  let left = Math.abs(Math.round(seconds));
  const parts = order.flatMap((unit) => {
    const count = Math.floor(left / unitSizes[unit]);
    left -= count * unitSizes[unit];
    return count ? `${count} ${count === 1 ? unit.slice(0, -1) : unit}` : [];
  });
  return parts.join(", ") || "Nothing";
}

/** What it is made of. The largest part takes all that is left over. */
export function split(seconds: number, units: readonly DurationUnit[]) {
  let left = seconds;
  return units.map((unit) => {
    const count = Math.floor(left / unitSizes[unit]);
    left -= count * unitSizes[unit];
    return count;
  });
}

const stepButton = "[--btn:calc(var(--box)-0.625rem)]";

/** Days, hours, minutes and seconds, each a number to type or to step. */
export function DurationBase({
  value,
  defaultValue = 0,
  onValueChange,
  units = ["hours", "minutes"],
  min = 0,
  max = Infinity,
  step = 1,
  quick,
  name,
  onHeld,
  entry,
  foot,
  ...given
}: DurationBaseProps & {
  /** Hears when something was more or less than it may be. */
  onHeld?: (end: "min" | "max" | null) => void;
  /** Takes the place of the parts. */
  entry?: (from: {
    id: string;
    seconds: number;
    set: (seconds: number) => void;
    nudge: (way: number) => void;
  }) => ReactNode;
  /** Stands under it. */
  foot?: ReactNode;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const [now, setNow] = useKept(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<{ at: number; text: string } | null>(null);
  useFormReset(hidden, () => setNow(defaultValue));
  const parts = order.filter((unit) => units.includes(unit));
  const least = unitSizes[parts[parts.length - 1] ?? "minutes"];
  const { disabled, accent, theme, motion, corners, label, size } = given;
  const looks = { accent, theme, motion, corners };
  const set = (seconds: number) => {
    const held = Math.min(max, Math.max(min, seconds));
    onHeld?.(held < seconds ? "max" : held > seconds ? "min" : null);
    if (held !== now) setNow(held);
  };
  const nudge = (way: number) =>
    set(
      (way > 0 ? Math.floor(now / (least * step)) : Math.ceil(now / (least * step))) * least * step +
        way * least * step,
    );
  const counts = split(now, parts);

  function type(at: number, text: string) {
    const digits = text.replace(/\D/g, "").slice(-(at === 0 ? 4 : 2));
    setDraft({ at, text: digits });
  }
  const settle = () => {
    if (!draft) return;
    setDraft(null);
    if (draft.text !== "")
      set(
        parts.reduce((sum, unit, at) => sum + (at === draft.at ? Number(draft.text) : counts[at]) * unitSizes[unit], 0),
      );
  };
  function keys(event: KeyboardEvent<HTMLInputElement>, at: number) {
    const all = [...(box.current?.querySelectorAll("input") ?? [])];
    const input = event.currentTarget;
    const way = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
    if (way) {
      event.preventDefault();
      setDraft(null);
      const from =
        draft?.at === at && draft.text ? now + (Number(draft.text) - counts[at]) * unitSizes[parts[at]] : now;
      set(from + way * unitSizes[parts[at]] * (at === parts.length - 1 ? step : 1));
      return;
    }
    if (event.key === "Enter" && draft) return void (event.preventDefault(), settle());
    // From one part into the next, once the cursor is at the edge.
    const all0 = input.selectionStart === 0 && input.selectionEnd === input.value.length;
    const to =
      event.key === "ArrowRight" && (all0 || input.selectionStart === input.value.length)
        ? at + 1
        : event.key === "ArrowLeft" && (all0 || input.selectionEnd === 0)
          ? at - 1
          : event.key === "Backspace" && !input.value
            ? at - 1
            : null;
    if (to === null || !all[to]) return;
    event.preventDefault();
    all[to].focus();
    all[to].select();
  }

  return (
    <Framed id={id} group given={given}>
      <div className="flex max-w-full flex-wrap items-center gap-2">
        <div
          ref={box}
          className={cn(
            "group/box relative flex h-(--btn) min-w-0 items-center gap-1 rounded-[min(0.6875rem,var(--btn-corner))] ps-3 pe-1 [--box:var(--btn)]",
            edged,
            "[--fill:var(--btn-well)]",
            !disabled && "hover:[--btn-edge:linear-gradient(var(--btn-faint),var(--btn-faint))]",
          )}
        >
          {entry
            ? entry({ id, seconds: now, set, nudge })
            : parts.map((unit, at) => (
                <span key={unit} className={cn("flex items-baseline gap-0.5", fact, "text-[0.95em]")}>
                  <input
                    {...autofill()}
                    type="text"
                    inputMode="numeric"
                    role="spinbutton"
                    aria-label={label ? `${label}, ${unit}` : unit}
                    aria-valuenow={counts[at]}
                    aria-valuetext={`${counts[at]} ${counts[at] === 1 ? unit.slice(0, -1) : unit}`}
                    aria-invalid={Boolean(given.error) || undefined}
                    aria-describedby={noteId(id, given)}
                    disabled={disabled}
                    value={draft?.at === at ? draft.text : String(counts[at]).padStart(2, "0")}
                    onFocus={(event) => event.currentTarget.select()}
                    onBlur={settle}
                    onChange={(event) => type(at, event.target.value)}
                    onKeyDown={(event) => keys(event, at)}
                    className={cn(
                      typed,
                      "rounded-[min(0.25rem,var(--btn-corner))] text-end focus:bg-(--btn-soft-hover)",
                    )}
                    style={{
                      width: `${Math.max(2, String(counts[at]).length, draft?.at === at ? draft.text.length : 0) + 0.4}ch`,
                    }}
                  />
                  <span aria-hidden className="me-1 text-(--btn-muted)">
                    {unit[0]}
                  </span>
                </span>
              ))}
          <span className="ms-1 flex shrink-0">
            <Button
              {...looks}
              size="small"
              variant="quiet"
              icon={<MinusIcon />}
              aria-label="Less"
              disabled={disabled || now <= min}
              onClick={() => nudge(-1)}
              className={stepButton}
            />
            <Button
              {...looks}
              size="small"
              variant="quiet"
              icon={<PlusIcon />}
              aria-label="More"
              disabled={disabled || now >= max}
              onClick={() => nudge(1)}
              className={stepButton}
            />
          </span>
          <span
            aria-hidden
            className={cn(
              outlined,
              "transition-opacity duration-150",
              given.error ? "border-(--btn-red)" : "opacity-0 group-has-[input:focus]/box:opacity-100",
            )}
          />
        </div>
        {quick?.length ? (
          <div role="group" aria-label="Quick lengths" className="flex flex-wrap gap-1.5">
            {quick.map((seconds) => (
              <Button
                key={seconds}
                {...looks}
                size={size === "large" ? "medium" : "small"}
                variant={seconds === now ? "soft" : "outline"}
                aria-pressed={seconds === now}
                aria-label={longTime(seconds)}
                disabled={disabled || seconds < min || seconds > max}
                onClick={() => set(seconds)}
                className={cn(fact, "px-2.5 text-[0.75rem]")}
              >
                {shortTime(seconds)}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      {foot}
      <input ref={hidden} type="hidden" name={name} value={now} disabled={disabled || !name} />
    </Framed>
  );
}
