"use client";

import { EditorBase, type EditorBaseProps } from "./parts/editor-base";

export type EditorProps = EditorBaseProps;

export function Editor(props: EditorProps) {
  return <EditorBase {...props} />;
}
