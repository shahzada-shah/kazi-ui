"use client";

import { ShellBase, type ShellBaseProps } from "./parts/shell-base";

export type AppShellProps = ShellBaseProps;

/** The frame of an app: a bar, a sidebar, the page, and more about what is picked. */
export function AppShell(props: AppShellProps) {
  return <ShellBase {...props} />;
}
