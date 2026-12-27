"use client";

import { CropBase, type CropArea, type CropBaseProps } from "./parts/crop-base";

export type { CropArea };
export type ImageCropperProps = CropBaseProps;

export function ImageCropper(props: ImageCropperProps) {
  return <CropBase {...props} />;
}
