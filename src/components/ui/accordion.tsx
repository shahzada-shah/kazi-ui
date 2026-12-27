"use client";

import { AccordionBase, type AccordionBaseProps } from "./parts/accordion-base";

export type { AccordionItem } from "./parts/accordion-base";
export type AccordionProps = AccordionBaseProps;

export function Accordion(props: AccordionProps) {
  return <AccordionBase {...props} />;
}
