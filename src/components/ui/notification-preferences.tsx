"use client";

import { ChannelsBase, type ChannelsBaseProps } from "./parts/channels-base";

export type NotificationPreferencesProps = ChannelsBaseProps;

/** What people hear of, and how: by email, on their phone, or not at all. */
export function NotificationPreferences(props: NotificationPreferencesProps) {
  return <ChannelsBase {...props} />;
}
