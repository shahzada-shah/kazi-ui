"use client";

import { ToolBase, type ToolBaseProps, type ToolStatus } from "./parts/tool-base";

export type { ToolStatus };
export type ToolCallProps = ToolBaseProps;

export function ToolCall(props: ToolCallProps) {
  return <ToolBase {...props} />;
}
