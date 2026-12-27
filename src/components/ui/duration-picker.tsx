"use client";

import { DurationBase, type DurationBaseProps, type DurationUnit } from "./parts/duration-base";

export type { DurationUnit };
export type DurationPickerProps = DurationBaseProps;

export function DurationPicker(props: DurationPickerProps) {
  return <DurationBase {...props} />;
}
