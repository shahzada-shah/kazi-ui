"use client";

import { CompareBase, type CompareBaseProps } from "./parts/compare-base";

export type BeforeAndAfterProps = CompareBaseProps;

export function BeforeAndAfter(props: BeforeAndAfterProps) {
  return <CompareBase {...props} />;
}
