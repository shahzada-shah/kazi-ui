"use client";

import { RoadmapBase, type RoadmapBaseProps, type RoadmapItem } from "./parts/roadmap-base";

export type { RoadmapItem };
export type RoadmapProps = RoadmapBaseProps;

export function Roadmap(props: RoadmapProps) {
  return <RoadmapBase {...props} />;
}
