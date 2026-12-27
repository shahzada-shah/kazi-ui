"use client";

import { ConversationBase, type ConversationBaseProps, type ConversationMessage } from "./parts/conversation-base";

export type { ConversationMessage };
export type ConversationProps = ConversationBaseProps;

export function Conversation(props: ConversationProps) {
  return <ConversationBase {...props} />;
}
