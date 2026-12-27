"use client";

import { SortBase, type SortableItem, type SortBaseProps } from "./parts/sort-base";

export type { SortableItem };
export type SortableListProps = SortBaseProps;

export function SortableList(props: SortableListProps) {
  return <SortBase {...props} />;
}
