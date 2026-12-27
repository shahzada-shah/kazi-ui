"use client";

import { RanksBase, type LeaderboardRow, type RanksBaseProps } from "./parts/ranks-base";

export type { LeaderboardRow };
export type LeaderboardProps = RanksBaseProps;

export function Leaderboard(props: LeaderboardProps) {
  return <RanksBase {...props} />;
}
