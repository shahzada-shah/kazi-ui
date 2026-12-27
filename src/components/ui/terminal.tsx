"use client";

import { TerminalBase, type TerminalBaseProps } from "./parts/terminal-base";

export type TerminalProps = TerminalBaseProps;

/** Commands to copy, and what they say. */
export function Terminal(props: TerminalProps) {
  return <TerminalBase {...props} />;
}
