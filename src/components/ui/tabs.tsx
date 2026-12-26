"use client";

import { TabsBase } from "./parts/tabs-base";
import type { TabItem, TabsBaseProps } from "./parts/tabs-props";

export type { TabItem };

export type TabsProps = TabsBaseProps;

export function Tabs(props: TabsProps) {
  return <TabsBase {...props} />;
}
