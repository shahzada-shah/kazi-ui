"use client";

import { HandoffBase, type HandoffBaseProps } from "./parts/handoff-base";

export type HandoffCardProps = HandoffBaseProps;

/** Work that goes from one person or agent to another, with what they need to know. */
export function HandoffCard(props: HandoffCardProps) {
  return <HandoffBase {...props} />;
}
