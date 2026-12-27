"use client";

import { CodeBase, type CodeBaseProps } from "./parts/code-base";

export type OneTimeCodeProps = CodeBaseProps;

export function OneTimeCode(props: OneTimeCodeProps) {
  return <CodeBase {...props} />;
}
