"use client";

import { TagBase, type TagBaseProps } from "./parts/tag-base";

export type TagInputProps = TagBaseProps;

export function TagInput(props: TagInputProps) {
  return <TagBase {...props} />;
}
