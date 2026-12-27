"use client";

import { MessagesBase, type MessagesBaseProps } from "./parts/messages-base";

export type MessageScrollerProps = MessagesBaseProps;

export function MessageScroller(props: MessageScrollerProps) {
  return <MessagesBase {...props} />;
}
