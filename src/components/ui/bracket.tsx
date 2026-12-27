"use client";

import {
  BracketBase,
  type BracketBaseProps,
  type BracketMatch,
  type BracketRound,
  type BracketSide,
} from "./parts/bracket-base";

export type { BracketMatch, BracketRound, BracketSide };
export type BracketProps = BracketBaseProps;

export function Bracket(props: BracketProps) {
  return <BracketBase {...props} />;
}
