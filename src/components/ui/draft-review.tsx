"use client";

import { DraftBase, type DraftBaseProps } from "./parts/draft-base";

export type DraftReviewProps = DraftBaseProps;

/** A message to look over before it goes out. People change it, take it, or leave it. It sends nothing by itself. */
export function DraftReview(props: DraftReviewProps) {
  return <DraftBase {...props} />;
}
