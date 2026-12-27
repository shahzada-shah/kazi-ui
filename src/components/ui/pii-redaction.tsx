"use client";

import { RedactBase, type RedactBaseProps } from "./parts/redact-base";

export type PiiRedactionProps = RedactBaseProps;

/** A text with what is private in it, to hide one by one or all at once. */
export function PiiRedaction(props: PiiRedactionProps) {
  return <RedactBase {...props} />;
}
