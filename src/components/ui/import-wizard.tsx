"use client";

import { ImportBase, type ImportBaseProps } from "./parts/import-base";

export type ImportWizardProps = ImportBaseProps;

/** Brings a file of rows into your app: pick it, match its columns, look at what is wrong, and say yes. */
export function ImportWizard(props: ImportWizardProps) {
  return <ImportBase {...props} />;
}
