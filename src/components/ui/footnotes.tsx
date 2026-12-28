"use client";

import { FootnotesBase, type FootnotesBaseProps } from "./parts/footnotes-base";

export type FootnotesProps = FootnotesBaseProps;

export function Footnotes(props: FootnotesProps) {
  return <FootnotesBase {...props} />;
}
