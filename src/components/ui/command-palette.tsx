"use client";

import { CommandBase, type CommandBaseProps, type CommandGroup, type CommandItem } from "./parts/command-base";

export type { CommandGroup, CommandItem };
export type CommandPaletteProps = CommandBaseProps;

export function CommandPalette(props: CommandPaletteProps) {
  return <CommandBase {...props} />;
}
