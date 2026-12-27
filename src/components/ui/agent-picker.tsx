"use client";

import { AgentsBase, type AgentsBaseProps, type AgentStatus, type PickableAgent } from "./parts/agents-base";

export type { AgentStatus, PickableAgent };
export type AgentPickerProps = AgentsBaseProps;

export function AgentPicker(props: AgentPickerProps) {
  return <AgentsBase {...props} />;
}
