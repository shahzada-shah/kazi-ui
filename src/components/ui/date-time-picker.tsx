"use client";

import { DateTimeBase, type DateTimeBaseProps } from "./parts/date-time-base";

export type DateTimePickerProps = DateTimeBaseProps;

export function DateTimePicker(props: DateTimePickerProps) {
  return <DateTimeBase {...props} />;
}
