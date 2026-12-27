"use client";

import { OverflowBase, type OverflowBaseProps, type OverflowItem } from "./parts/overflow-base";

export type { OverflowItem };
export type OverflowListProps = OverflowBaseProps;

/** A row that puts what has no room into a menu. */
export function OverflowList(props: OverflowListProps) {
  return <OverflowBase {...props} />;
}
