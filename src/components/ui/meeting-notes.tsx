"use client";

import {
  MinutesBase,
  type MeetingAction,
  type MeetingMoment,
  type MeetingNote,
  type MinutesBaseProps,
} from "./parts/minutes-base";

export type { MeetingAction, MeetingMoment, MeetingNote };
export type MeetingNotesProps = MinutesBaseProps;

export function MeetingNotes(props: MeetingNotesProps) {
  return <MinutesBase {...props} />;
}
