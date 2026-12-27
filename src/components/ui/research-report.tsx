"use client";

import { ResearchBase, type ResearchBaseProps, type ResearchSource, type ResearchStep } from "./parts/research-base";

export type { ResearchSource, ResearchStep };
export type ResearchReportProps = ResearchBaseProps;

export function ResearchReport(props: ResearchReportProps) {
  return <ResearchBase {...props} />;
}
