"use client";

import { AudioBase, type AudioBaseProps } from "./parts/audio-base";

export type AudioPlayerProps = AudioBaseProps;

export function AudioPlayer(props: AudioPlayerProps) {
  return <AudioBase {...props} />;
}
