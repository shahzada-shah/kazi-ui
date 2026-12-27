"use client";

import { DeedsBase, type DeedsBaseProps, type MessageAction, type MessageRating } from "./parts/deeds-base";

export type { MessageAction, MessageRating };
export type MessageActionsProps = DeedsBaseProps;

export function MessageActions(props: MessageActionsProps) {
  return <DeedsBase {...props} />;
}
