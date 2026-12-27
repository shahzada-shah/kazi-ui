"use client";

import { SeatsBase, type SeatRow, type SeatsBaseProps } from "./parts/seats-base";

export type { SeatRow };
export type SeatPickerProps = SeatsBaseProps;

export function SeatPicker(props: SeatPickerProps) {
  return <SeatsBase {...props} />;
}
