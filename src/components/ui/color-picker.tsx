"use client";

import { ColorBase, type ColorBaseProps, type ColorSwatch } from "./parts/color-parts";

export type { ColorSwatch };
export type ColorPickerProps = ColorBaseProps;

export function ColorPicker(props: ColorPickerProps) {
  return <ColorBase {...props} />;
}
