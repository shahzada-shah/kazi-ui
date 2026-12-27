"use client";

import { ShortcutBase, type ShortcutBaseProps } from "./parts/shortcut-base";

export type ShortcutRecorderProps = ShortcutBaseProps;

export function ShortcutRecorder(props: ShortcutRecorderProps) {
  return <ShortcutBase {...props} />;
}
