"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { useKept } from "@/hooks/use-kept";
import { fact, useStill } from "./parts/button-parts";
import { PickBase, type PickBaseProps } from "./parts/pick-base";
import { ScrubBase } from "./parts/scrub-base";
import { Reveal } from "./parts/reveal";

export type AspectRatioPickerProps = PickBaseProps & {
  /** The shapes to pick from, each as `width:height`. */
  ratios?: readonly string[];
  /** Adds a shape of your own, with a width and a height to set. */
  custom?: boolean;
  /** What the custom shape is called. */
  customLabel?: string;
};

const usual = ["1:1", "16:9", "9:16", "4:3", "3:2"];
const names: Record<string, string> = { "1:1": "Square", "16:9": "Wide", "9:16": "Tall" };
const read = (ratio: string | null | undefined) => {
  const [width, height] = (ratio ?? "").split(":").map(Number);
  return width > 0 && height > 0 ? ([width, height] as const) : null;
};

/** The outline of a shape, as large as fits in a square. */
function Outline({ of, on }: { of: string; on: boolean }) {
  const [width, height] = read(of) ?? [1, 1];
  const long = 20 / Math.max(width, height);
  const [w, h] = [width * long, height * long].map((side) => Math.max(3, Math.round(side * 10) / 10));
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6">
      <rect
        x={12 - w / 2}
        y={12 - h / 2}
        width={w}
        height={h}
        rx={Math.min(2, w / 3, h / 3)}
        strokeWidth="1.5"
        className={cn(
          "transition-colors duration-150",
          on ? "fill-(--btn-on-soft) stroke-(--btn-tone)" : "fill-none stroke-(--btn-muted)",
        )}
      />
    </svg>
  );
}

export function AspectRatioPicker({
  label = "Shape",
  ratios = usual,
  custom = false,
  customLabel = "Custom",
  value,
  defaultValue,
  onValueChange,
  ...props
}: AspectRatioPickerProps) {
  const id = useId();
  const still = useStill(props.motion);
  const [picked, setPicked] = useKept<string | null>(
    value,
    defaultValue ?? ratios[0] ?? null,
    onValueChange as (value: string | null) => void,
  );
  // A shape that is not in the list can only be one of their own.
  const [opened, setOpened] = useState(false);
  const own = custom && (opened || (picked !== null && !ratios.includes(picked)));
  const [width, height] = read(picked) ?? [1, 1];
  const { disabled, accent, theme, motion, corners } = props;
  const list = ratios.map((ratio) => ({
    value: ratio,
    words: ratio,
    name: names[ratio] ? `${ratio}, ${names[ratio].toLowerCase()}` : ratio,
  }));
  const side = (name: string, at: 0 | 1) => (
    <ScrubBase
      {...{ accent, theme, motion, corners, disabled }}
      size="small"
      aria-label={name}
      handle={name[0]}
      min={1}
      max={9999}
      value={at ? height : width}
      onValueChange={(next) => setPicked(at ? `${width}:${next}` : `${next}:${height}`)}
    />
  );
  return (
    <PickBase
      {...props}
      label={label}
      value={own ? id : picked}
      defaultValue={defaultValue ?? ratios[0] ?? null}
      onValueChange={(next) => {
        setOpened(next === id);
        if (next !== id) setPicked(next);
      }}
      items={custom ? [...list, { value: id, words: customLabel, name: customLabel }] : list}
      name={undefined}
      row="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2"
      tile={(_, on) =>
        cn(
          "grid min-w-0 justify-items-center gap-1 rounded-[min(0.625rem,var(--btn-corner))] border bg-(--btn-panel) px-1 py-2 transition-colors duration-150",
          on ? "border-(--btn-tone)" : "border-(--btn-line) text-(--btn-muted)",
          !on && !disabled && "hover:border-(--btn-faint)",
        )
      }
      foot={() => (
        <>
          {custom && (
            <Reveal open={own} still={still}>
              <div className="grid max-w-52 grid-cols-2 gap-2 pt-2">
                {side("Width", 0)}
                {side("Height", 1)}
              </div>
            </Reveal>
          )}
          {props.name && <input type="hidden" name={props.name} value={picked ?? ""} />}
        </>
      )}
    >
      {(item, on) => (
        <>
          <Outline of={item.value === id ? (own ? `${width}:${height}` : "5:4") : item.value} on={on} />
          <span className={cn("max-w-full truncate", item.value === id ? "text-[0.8125em]" : fact)}>{item.words}</span>
        </>
      )}
    </PickBase>
  );
}
