"use client";

import { ToggleGroupBase } from "./parts/toggle-group-base";
import type { ToggleGroupBaseProps, ToggleItem, ToggleMode, ToggleValue } from "./parts/toggle-props";

export type { ToggleItem, ToggleMode, ToggleValue };

export type ToggleButtonGroupProps<Mode extends ToggleMode = "single"> = ToggleGroupBaseProps<Mode>;

export function ToggleButtonGroup<Mode extends ToggleMode = "single">(props: ToggleButtonGroupProps<Mode>) {
  return <ToggleGroupBase {...props} />;
}
