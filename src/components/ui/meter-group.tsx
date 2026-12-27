"use client";

import { MeterBase, type Meter, type MeterBaseProps } from "./parts/meter-base";

export type { Meter };
export type MeterGroupProps = MeterBaseProps;

export function MeterGroup(props: MeterGroupProps) {
  return <MeterBase {...props} />;
}
