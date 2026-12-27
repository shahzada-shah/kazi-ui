"use client";

import { SelectionBase, type SelectionAction, type SelectionBaseProps } from "./parts/selection-base";

export type { SelectionAction };
export type SelectionToolbarProps = SelectionBaseProps;

export function SelectionToolbar(props: SelectionToolbarProps) {
  return <SelectionBase {...props} />;
}
