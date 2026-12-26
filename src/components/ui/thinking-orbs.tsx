"use client";

import { OrbBase, type OrbProps } from "./parts/orb";
import { shapes } from "./thinking-orbs-engine";

export type OrbState = "thinking" | "working" | "waiting" | "done";

export type ThinkingOrbsProps = OrbProps & {
  /** What the agent is doing. The dots flow from one shape to the next when it changes. */
  state?: OrbState;
};

const names: Record<OrbState, string> = {
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting for you",
  done: "Done",
};

export function ThinkingOrbs({ state = "thinking", ...props }: ThinkingOrbsProps) {
  return <OrbBase state={state} shape={() => shapes[state]} name={names[state]} {...props} />;
}
