"use client";

import { CitationsBase, type CitationsBaseProps } from "./parts/citations-base";

export type { CitationSource } from "./parts/citations-base";
export type CitationsProps = CitationsBaseProps;

export function Citations(props: CitationsProps) {
  return <CitationsBase {...props} />;
}
