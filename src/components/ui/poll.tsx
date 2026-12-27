"use client";

import { PollBase, type PollBaseProps, type PollOption } from "./parts/poll-base";

export type { PollOption };
export type PollProps = PollBaseProps;

export function Poll(props: PollProps) {
  return <PollBase {...props} />;
}
