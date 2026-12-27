"use client";

import { JsonBase, type JsonBaseProps } from "./parts/json-base";

export type JsonViewerProps = JsonBaseProps;

/** Data as a tree, one level at a time. */
export function JsonViewer(props: JsonViewerProps) {
  return <JsonBase {...props} />;
}
