"use client";

import { FleetBase, type FleetAgent, type FleetBaseProps, type FleetState } from "./parts/fleet-base";

export type { FleetAgent, FleetState };
export type AgentFleetProps = FleetBaseProps;

export function AgentFleet(props: AgentFleetProps) {
  return <FleetBase {...props} />;
}
