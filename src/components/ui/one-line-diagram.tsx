"use client";

import { FeedersBase, type FeedersBaseProps, type OneLineKind, type OneLineNode } from "./parts/feeders-base";

export type { OneLineKind, OneLineNode };
export type OneLineDiagramProps = FeedersBaseProps;

export function OneLineDiagram(props: OneLineDiagramProps) {
  return <FeedersBase {...props} />;
}
