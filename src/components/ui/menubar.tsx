"use client";

import type { MenuItem } from "./parts/menu-parts";
import { MenubarBase, type Menu, type MenubarBaseProps } from "./parts/menubar-base";

export type MenubarItem = MenuItem;
export type MenubarMenu = Menu;
export type MenubarProps = MenubarBaseProps;

export function Menubar(props: MenubarProps) {
  return <MenubarBase {...props} />;
}
