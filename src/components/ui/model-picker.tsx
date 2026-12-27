"use client";

import { ModelBase, type ModelBaseProps } from "./parts/model-base";

export type ModelPickerProps = ModelBaseProps;

/** A small button that says which model answers, with a list to pick another. */
export function ModelPicker(props: ModelPickerProps) {
  return <ModelBase {...props} />;
}
