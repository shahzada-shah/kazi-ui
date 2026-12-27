"use client";

import { ServersBase, type ServersBaseProps } from "./parts/servers-base";

export type ToolConnectionsProps = ServersBaseProps;

/** Where the tools of an assistant come from, with a switch for each. */
export function ToolConnections(props: ToolConnectionsProps) {
  return <ServersBase {...props} />;
}
