"use client";

import { PlaceholderBase, type PlaceholderBaseProps } from "./parts/placeholder-base";

export type GenerationPlaceholderProps = PlaceholderBaseProps;

export function GenerationPlaceholder(props: GenerationPlaceholderProps) {
  return <PlaceholderBase {...props} />;
}
