"use client";

import { WorkspaceBase, type Workspace, type WorkspaceBaseProps } from "./parts/workspace-base";

export type { Workspace };
export type WorkspaceSwitcherProps = WorkspaceBaseProps;

export function WorkspaceSwitcher(props: WorkspaceSwitcherProps) {
  return <WorkspaceBase {...props} />;
}
