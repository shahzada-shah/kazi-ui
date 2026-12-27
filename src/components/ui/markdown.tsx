"use client";

import { MarkdownBase, type MarkdownBaseProps } from "./parts/markdown-base";

export type MarkdownProps = MarkdownBaseProps;

/** Text written as Markdown, in the look of everything else. */
export function Markdown(props: MarkdownProps) {
  return <MarkdownBase {...props} />;
}
