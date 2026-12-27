"use client";

import { ReferencesBase, type ImageReference, type ReferencesBaseProps } from "./parts/references-base";

export type { ImageReference };
export type ImageReferencesProps = ReferencesBaseProps;

export function ImageReferences(props: ImageReferencesProps) {
  return <ReferencesBase {...props} />;
}
