"use client";

import { FeedbackBase, type FeedbackAnswer, type FeedbackBaseProps } from "./parts/feedback-base";

export type { FeedbackAnswer };
export type FeedbackProps = FeedbackBaseProps;

export function Feedback(props: FeedbackProps) {
  return <FeedbackBase {...props} />;
}
