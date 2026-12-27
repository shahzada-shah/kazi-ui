"use client";

import { TuningBase, type AgentSettingsValue, type AgentTool, type TuningBaseProps } from "./parts/tuning-base";

export type { AgentSettingsValue, AgentTool };
export type AgentSettingsProps = TuningBaseProps;

export function AgentSettings(props: AgentSettingsProps) {
  return <TuningBase {...props} />;
}
