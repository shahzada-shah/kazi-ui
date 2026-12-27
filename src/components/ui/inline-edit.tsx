"use client";

import { InlineEditBase, type InlineEditBaseProps } from "./parts/inline-edit-base";

export type InlineEditProps = InlineEditBaseProps;

export function InlineEdit(props: InlineEditProps) {
  return <InlineEditBase {...props} />;
}
