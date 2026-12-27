"use client";

import { BookingBase, type BookingBaseProps, type BookingDay, type BookingTime } from "./parts/booking-base";

export type { BookingDay, BookingTime };
export type BookingPickerProps = BookingBaseProps;

export function BookingPicker(props: BookingPickerProps) {
  return <BookingBase {...props} />;
}
