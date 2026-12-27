"use client";

import { LanesBase, type AgentHandoff, type AgentLane, type AgentSpan, type LanesBaseProps } from "./parts/lanes-base";

export type { AgentHandoff, AgentLane, AgentSpan };
export type MultiAgentTimelineProps = LanesBaseProps;

export function MultiAgentTimeline(props: MultiAgentTimelineProps) {
  return <LanesBase {...props} />;
}
