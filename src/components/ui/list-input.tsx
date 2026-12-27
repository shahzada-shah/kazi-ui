"use client";

import type { ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { RowsBase, type RowsBaseProps } from "./parts/rows-base";

export type ListInputProps = RowsBaseProps & {
  /** The lines, when you keep them yourself. */
  value?: readonly string[];
  /** The lines at the start. */
  defaultValue?: readonly string[];
  /** Called on every change. */
  onValueChange?: (value: string[]) => void;
  /** Says what is wrong with a line, once someone has left it, or nothing when it is fine. */
  check?: (value: string, index: number) => ReactNode;
};

const ONE: readonly string[] = [""];

export function ListInput({ value, defaultValue = ONE, onValueChange, check, ...props }: ListInputProps) {
  const [lines, setLines] = useKept<readonly string[]>(value, defaultValue, (next) => onValueChange?.([...next]));
  return (
    <RowsBase
      {...props}
      values={lines}
      onValues={setLines}
      blank=""
      isBlank={(line) => line === ""}
      check={check}
      wire={(line) => line}
      draw={(line, set, { field }) => <input {...field} value={line} onChange={(event) => set(event.target.value)} />}
    />
  );
}
