"use client";

import { ScoreBase, type ScoreBaseProps, type ScoreSide } from "./parts/score-base";

export type { ScoreSide };
export type ScoreCardProps = ScoreBaseProps;

export function ScoreCard(props: ScoreCardProps) {
  return <ScoreBase {...props} />;
}
