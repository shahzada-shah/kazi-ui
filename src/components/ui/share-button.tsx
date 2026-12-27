"use client";

import { ShareBase, type ShareBaseProps, type ShareChoice } from "./parts/share-base";

export type { ShareChoice };
export type ShareButtonProps = ShareBaseProps;

export function ShareButton(props: ShareButtonProps) {
  return <ShareBase {...props} />;
}
