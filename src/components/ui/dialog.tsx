"use client";

import { DialogBase } from "./parts/dialog-base";
import type { DialogBaseProps } from "./parts/dialog-props";

export type DialogProps = DialogBaseProps;

export function Dialog(props: DialogProps) {
  return <DialogBase {...props} />;
}
