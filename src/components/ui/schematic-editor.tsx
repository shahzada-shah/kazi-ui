"use client";

import { SchematicBase, type SchematicBaseProps } from "./parts/schematic-base";
import type { Schematic, SchematicKind, SchematicNote, SchematicPart, SchematicWire } from "./parts/schematic-parts";

export type { Schematic, SchematicKind, SchematicNote, SchematicPart, SchematicWire };
export type SchematicEditorProps = SchematicBaseProps;

export function SchematicEditor(props: SchematicEditorProps) {
  return <SchematicBase {...props} />;
}
