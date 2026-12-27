"use client";

import { PinnedBase, type PinnedBaseProps, type PinnedListItem } from "./parts/pinned-base";

export type { PinnedListItem };
export type PinnedListProps = PinnedBaseProps;

export function PinnedList(props: PinnedListProps) {
  return <PinnedBase {...props} />;
}
