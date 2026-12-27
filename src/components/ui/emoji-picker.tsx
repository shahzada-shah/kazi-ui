"use client";

import { EmojiBase, type EmojiBaseProps } from "./parts/emoji-base";

export type EmojiPickerProps = EmojiBaseProps;

export function EmojiPicker(props: EmojiPickerProps) {
  return <EmojiBase {...props} />;
}
