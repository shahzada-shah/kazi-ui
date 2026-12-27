"use client";

import { RadialBase, type RadialBaseProps, type RadialItem } from "./parts/radial-base";

export type { RadialItem };
export type RadialMenuProps = RadialBaseProps;

export function RadialMenu(props: RadialMenuProps) {
  return <RadialBase {...props} />;
}
