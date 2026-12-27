"use client";

import { MentionBase, type Mention, type MentionBaseProps } from "./parts/mention-base";
import type { Suggestion } from "./parts/suggest";

export type { Mention };
export type MentionItem = Suggestion;
export type MentionInputProps = MentionBaseProps & {
  /** Who or what can be mentioned. */
  items?: readonly MentionItem[];
  /** The sign that opens the list. */
  trigger?: string;
  /** What the list is called, for screen readers. */
  listLabel?: string;
};

const NONE: readonly MentionItem[] = [];

export function MentionInput({ items = NONE, trigger = "@", listLabel = "People", ...props }: MentionInputProps) {
  return <MentionBase {...props} sets={[{ sign: trigger, items, label: listLabel }]} />;
}
