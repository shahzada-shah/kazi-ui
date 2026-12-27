"use client";

import { SlideBase, type SlideBaseProps } from "./parts/slide-base";

export type SlideToConfirmProps = SlideBaseProps;

export function SlideToConfirm(props: SlideToConfirmProps) {
  return <SlideBase {...props} />;
}
