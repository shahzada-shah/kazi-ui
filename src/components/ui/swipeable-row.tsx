"use client";

import { SwipeRowBase, type SwipeAction, type SwipeRowBaseProps } from "./parts/swipe-base";

export type { SwipeAction };
export type SwipeableRowProps = SwipeRowBaseProps;

export function SwipeableRow(props: SwipeableRowProps) {
  return <SwipeRowBase {...props} />;
}
