"use client";

import { useId } from "react";
import { useKept } from "@/hooks/use-kept";
import { edged } from "./parts/button-parts";
import { Framed, type FramedProps } from "./parts/framed";
import { Wheel, type WheelItem } from "./parts/wheel-base";
import { cn } from "@/lib/cn";

export type { WheelItem };
export type WheelPickerProps = FramedProps & {
  /** The rows: plain words, or items with a value. */
  items?: readonly (string | WheelItem)[];
  /** The picked one, when you keep it yourself. */
  value?: string | null;
  /** The picked one at the start. */
  defaultValue?: string | null;
  /** Runs when another row comes to the middle. */
  onValueChange?: (value: string) => void;
  /** How many rows show. */
  rows?: 3 | 5 | 7;
  /** The name of the value in a form. */
  name?: string;
};

const NONE: readonly string[] = [];

export function WheelPicker({
  items = NONE,
  value,
  defaultValue = null,
  onValueChange,
  rows = 5,
  name,
  label = "Pick one",
  disabled,
  ...given
}: WheelPickerProps) {
  const id = useId();
  const [picked, setPicked] = useKept<string | null>(
    value,
    defaultValue,
    (next) => next !== null && onValueChange?.(next),
  );
  return (
    <Framed id={id} group given={{ ...given, label, disabled }}>
      <div className={cn(edged, "rounded-[min(0.875rem,var(--btn-corner))] [--fill:var(--btn-panel)]")}>
        <Wheel
          label={label}
          items={items}
          value={picked}
          onPick={setPicked}
          rows={rows}
          disabled={disabled}
          still={given.motion === "none"}
        />
      </div>
      {name && <input type="hidden" name={name} value={picked ?? ""} />}
    </Framed>
  );
}
