"use client";

import { HistoryBase, type Chat, type HistoryBaseProps } from "./parts/history-base";

export type { Chat };
export type ChatHistoryProps = HistoryBaseProps;

export function ChatHistory(props: ChatHistoryProps) {
  return <HistoryBase {...props} />;
}
