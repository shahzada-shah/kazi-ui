"use client";

import { VideoBase, type VideoBaseProps } from "./parts/video-base";

export type VideoProps = VideoBaseProps;

export function Video(props: VideoProps) {
  return <VideoBase {...props} />;
}
