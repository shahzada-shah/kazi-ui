"use client";

import { ActionBarBase, type ActionBarBaseProps, type ActionBarItem } from "./parts/action-bar-base";

export type ExpandableActionBarItem = ActionBarItem;
export type ExpandableActionBarProps = ActionBarBaseProps;

export function ExpandableActionBar(props: ExpandableActionBarProps) {
  return <ActionBarBase {...props} />;
}
