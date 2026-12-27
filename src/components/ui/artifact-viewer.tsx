"use client";

import {
  ArtifactBase,
  type ArtifactBaseProps,
  type ArtifactKind,
  type ArtifactVersion,
  type ArtifactView,
} from "./parts/artifact-base";

export type { ArtifactKind, ArtifactVersion, ArtifactView };
export type ArtifactViewerProps = ArtifactBaseProps;

export function ArtifactViewer(props: ArtifactViewerProps) {
  return <ArtifactBase {...props} />;
}
