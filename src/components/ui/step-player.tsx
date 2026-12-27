"use client";

import { PlayerBase, type PlayerBaseProps } from "./parts/player-base";

export type StepPlayerProps = PlayerBaseProps;

export function StepPlayer(props: StepPlayerProps) {
  return <PlayerBase {...props} />;
}
