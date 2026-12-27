"use client";

import { IconGridBase, type IconGridProps } from "./parts/icon-grid-base";

export type IconPickerProps = IconGridProps;

/** Icons to search and to pick from. You say which, so nobody loads more than they need. */
export function IconPicker(props: IconPickerProps) {
  return <IconGridBase {...props} />;
}
