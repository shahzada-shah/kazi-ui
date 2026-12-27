"use client";

import { FormBase, type FormBaseProps, type FormErrors } from "./parts/form-base";

export type { FormErrors };
export type FormProps = FormBaseProps;

export function Form(props: FormProps) {
  return <FormBase {...props} />;
}
