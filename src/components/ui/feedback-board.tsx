"use client";

import { WishesBase, type WishesBaseProps } from "./parts/wishes-base";

export type FeedbackBoardProps = WishesBaseProps;

/** What people ask for, with votes, and a way to ask for more. */
export function FeedbackBoard(props: FeedbackBoardProps) {
  return <WishesBase {...props} />;
}
