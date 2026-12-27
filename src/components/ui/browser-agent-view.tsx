"use client";

import { BrowserBase, type BrowserBaseProps, type BrowserStatus, type BrowserStep } from "./parts/browser-base";

export type { BrowserStatus, BrowserStep };
export type BrowserAgentViewProps = BrowserBaseProps;

export function BrowserAgentView(props: BrowserAgentViewProps) {
  return <BrowserBase {...props} />;
}
