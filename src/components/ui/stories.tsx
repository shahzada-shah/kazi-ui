"use client";

import { StoriesBase, type StoriesBaseProps, type Story } from "./parts/stories-base";

export type { Story };
export type StoriesProps = StoriesBaseProps;

export function Stories(props: StoriesProps) {
  return <StoriesBase {...props} />;
}
