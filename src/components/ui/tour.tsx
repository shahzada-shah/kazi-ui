"use client";

import { TourBase, type TourBaseProps, type TourStep } from "./parts/tour-base";

export type { TourStep };
export type TourProps = TourBaseProps;

export function Tour(props: TourProps) {
  return <TourBase {...props} />;
}
