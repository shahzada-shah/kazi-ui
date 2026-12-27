"use client";

import { useKept } from "@/hooks/use-kept";
import { RulerBase, type RulerBaseProps } from "./parts/ruler-base";

export type RulerSliderProps = RulerBaseProps & {
  /** The value, when you keep it yourself. */
  value?: number;
  /** The value at the start. Left out, it is in the middle. */
  defaultValue?: number;
  /** Called with every new value. */
  onValueChange?: (value: number) => void;
};

export function RulerSlider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label = "Value",
  ...props
}: RulerSliderProps) {
  const [now, setNow] = useKept(value, defaultValue ?? min + Math.round((max - min) / 2 / step) * step, onValueChange);
  return (
    <RulerBase
      {...props}
      {...{ min, max, step, label }}
      thumbs={[{ name: label, value: now, min, max }]}
      onThumbs={([next]) => setNow(next)}
    />
  );
}
