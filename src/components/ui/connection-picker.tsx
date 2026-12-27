"use client";

import { ServicesBase, type ServicesBaseProps } from "./parts/services-base";

export type ConnectionPickerProps = ServicesBaseProps;

/** Other services people can connect, to search and to take away again. */
export function ConnectionPicker(props: ConnectionPickerProps) {
  return <ServicesBase {...props} />;
}
