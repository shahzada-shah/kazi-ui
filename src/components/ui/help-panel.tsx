"use client";

import { HelpBase, type HelpBaseProps } from "./parts/help-base";

export type HelpPanelProps = HelpBaseProps;

/** Help that opens where people are: articles to search and to read, and a way to write to you. */
export function HelpPanel(props: HelpPanelProps) {
  return <HelpBase {...props} />;
}
