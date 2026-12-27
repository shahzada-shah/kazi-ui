"use client";

import { MegaMenuBase, type MegaMenuBaseProps, type MegaMenuGroup, type MegaMenuItem } from "./parts/mega-menu-base";

export type { MegaMenuGroup, MegaMenuItem };
export type MegaMenuProps = MegaMenuBaseProps;

export function MegaMenu(props: MegaMenuProps) {
  return <MegaMenuBase {...props} />;
}
