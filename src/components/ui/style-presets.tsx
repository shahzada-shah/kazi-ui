"use client";

import { StylesBase, type StyleChoice, type StylesBaseProps } from "./parts/styles-base";

export type { StyleChoice };
export type StylePresetsProps = StylesBaseProps;

export function StylePresets(props: StylePresetsProps) {
  return <StylesBase {...props} />;
}
