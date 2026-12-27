"use client";

import { ReviewBase, type ReviewBaseProps } from "./parts/review-base";

export type CodeReviewProps = ReviewBaseProps;

/** What changed in some files, with comments on the lines and a check for what was seen. */
export function CodeReview(props: CodeReviewProps) {
  return <ReviewBase {...props} />;
}
