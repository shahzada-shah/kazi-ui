"use client";

import { PortraitBase, type PortraitBaseProps } from "./parts/portrait-base";

export type AvatarUploadProps = PortraitBaseProps;

export function AvatarUpload(props: AvatarUploadProps) {
  return <PortraitBase {...props} />;
}
