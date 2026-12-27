"use client";

import { VoiceBase, type VoiceBaseProps } from "./parts/voice-base";

export type VoiceRecorderProps = VoiceBaseProps;

/** Records a voice note with the microphone. Nothing leaves the page unless your app sends it. */
export function VoiceRecorder(props: VoiceRecorderProps) {
  return <VoiceBase {...props} />;
}
