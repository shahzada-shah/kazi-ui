"use client";

import { EnvBase, type EnvBaseProps } from "./parts/env-base";

export type EnvironmentVariablesProps = EnvBaseProps;

/** Names and values an app reads when it starts. Secrets stay hidden until someone asks. */
export function EnvironmentVariables(props: EnvironmentVariablesProps) {
  return <EnvBase {...props} />;
}
