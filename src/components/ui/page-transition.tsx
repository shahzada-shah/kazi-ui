"use client";

import { PassageBase, type PassageBaseProps } from "./parts/passage-base";

export type PageTransitionProps = PassageBaseProps;

export function PageTransition(props: PageTransitionProps) {
  return <PassageBase {...props} />;
}
