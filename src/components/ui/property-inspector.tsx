"use client";

import {
  InspectorBase,
  type InspectorBaseProps,
  type Property,
  type PropertyGroup,
  type PropertyValue,
  type PropertyValues,
} from "./parts/inspector-base";

export type { Property, PropertyGroup, PropertyValue, PropertyValues };
export type PropertyInspectorProps = InspectorBaseProps;

export function PropertyInspector(props: PropertyInspectorProps) {
  return <InspectorBase {...props} />;
}
