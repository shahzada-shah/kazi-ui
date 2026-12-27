"use client";

import { TreeBase, type TreeBaseProps, type TreeItem } from "./parts/tree-base";

export type { TreeItem };
export type TreeViewProps = TreeBaseProps;

export function TreeView(props: TreeViewProps) {
  return <TreeBase {...props} />;
}
