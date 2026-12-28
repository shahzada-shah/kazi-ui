"use client";

import { useId, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Input } from "../input";
import { Framed, type FramedProps } from "./framed";
import { lineAround, realInput } from "./choice-parts";

export type ColorSwatch = { name: string; value: string };

export type ColorBaseProps = FramedProps & {
  /** The color as `#rrggbb`, when you keep it yourself. */
  value?: string;
  /** The color at the start. */
  defaultValue?: string;
  /** Runs on every change, with a full color. */
  onValueChange?: (value: string) => void;
  /** Colors to pick with one press. Give each a name. */
  swatches?: readonly ColorSwatch[];
  /** Leaves out the field for a color of their own. */
  fixed?: boolean;
  /** What the field is called. */
  fieldLabel?: string;
  /** The name of the value in a form. */
  name?: string;
};

/** Reads `abc`, `#abc`, `#aabbcc` or `#aabbccdd`. Null when it is not a color. */
export function readColor(text: string) {
  const found = /^#?([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.exec(text.trim())?.[1].toLowerCase();
  if (!found) return null;
  return `#${found.length === 3 ? [...found].map((each) => each + each).join("") : found}`;
}

const NONE: readonly ColorSwatch[] = [];

/** Named colors, a field for any other, and the picked one in words. */
export function ColorBase({
  value,
  defaultValue = "",
  onValueChange,
  swatches = NONE,
  fixed = false,
  fieldLabel = "Color code",
  name,
  label = "Color",
  disabled,
  above,
  long = false,
  ...given
}: ColorBaseProps & {
  /** Drawn before the named colors. */
  above?: (color: string, pick: (color: string) => void) => ReactNode;
  /** Keeps how much shows through. */
  long?: boolean;
}) {
  const id = useId();
  const [color, setColor] = useKept(value, defaultValue, onValueChange);
  const [typing, setTyping] = useState<string | null>(null);
  const same = (a: string, b: string) => readColor(a) === readColor(b);
  const named = swatches.find((each) => same(each.value, color));
  const pick = (next: string) => {
    setTyping(null);
    setColor(next);
  };
  const wrong = typing !== null && typing.trim() !== "" && !readColor(typing);
  return (
    <Framed
      id={id}
      group
      given={{ ...given, label, disabled, error: given.error ?? (wrong ? "Use a code such as 1f6f5c." : undefined) }}
    >
      <div className="grid max-w-72 gap-3">
        {above?.(color, pick)}
        {swatches.length > 0 && (
          <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
            {swatches.map((each) => {
              const on = same(each.value, color);
              return (
                <span
                  key={each.name}
                  className={cn(
                    "relative grid size-8 place-items-center rounded-[min(0.5rem,var(--btn-corner))] border transition-[border-color] duration-150",
                    lineAround,
                    on ? "border-(--btn-live)" : "border-transparent hover:border-(--btn-faint)",
                  )}
                >
                  <span
                    aria-hidden
                    className="size-6 rounded-[min(0.3125rem,var(--btn-corner))] border border-(--btn-line)"
                    style={{ background: each.value }}
                  />
                  <input
                    type="radio"
                    name={`${id}-color`}
                    form={`${id}-none`}
                    aria-label={each.name}
                    value={each.value}
                    checked={on}
                    disabled={disabled}
                    onChange={() => pick(each.value)}
                    className={cn(realInput, "inset-0! size-full!")}
                  />
                </span>
              );
            })}
          </div>
        )}
        {!fixed && (
          <Input
            size={given.size}
            aria-label={fieldLabel}
            icon={
              <span
                className="size-4 rounded-[0.25rem] border border-(--btn-line)"
                style={{ background: readColor(color) ?? undefined }}
              />
            }
            value={typing ?? color.replace("#", "")}
            before="#"
            placeholder="1f6f5c"
            maxLength={9}
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            aria-invalid={wrong || undefined}
            className="font-mono"
            onValueChange={(text) => {
              setTyping(text);
              const read = readColor(text);
              if (read && (long || read.length === 7)) setColor(read);
            }}
            onBlur={() => setTyping(null)}
          />
        )}
      </div>
      <p role="status" className="mt-2 text-[0.8125rem] leading-snug text-(--btn-muted)">
        {color ? (named ? named.name : color) : "No color yet"}
      </p>
      {name && <input type="hidden" name={name} value={color} />}
    </Framed>
  );
}
