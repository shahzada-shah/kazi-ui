"use client";

import { SlashBase, type SlashCommand, type SlashMenuBaseProps } from "./parts/slash-base";

export type { SlashCommand };
export type SlashMenuProps = SlashMenuBaseProps;

export function SlashMenu(props: SlashMenuProps) {
  return <SlashBase {...props} />;
}
