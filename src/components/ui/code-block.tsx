"use client";

import { CodeBlockBase, type CodeBlockBaseProps } from "./parts/code-block-base";

export type CodeBlockProps = CodeBlockBaseProps;

export function CodeBlock(props: CodeBlockProps) {
  return <CodeBlockBase {...props} />;
}
