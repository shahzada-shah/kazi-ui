"use client";

import { ReadAlongBase, type ReadAlongBaseProps, type SpokenSentence } from "./parts/read-along-base";

export type { SpokenSentence };
export type ReadAlongProps = ReadAlongBaseProps;

export function ReadAlong(props: ReadAlongProps) {
  return <ReadAlongBase {...props} />;
}
