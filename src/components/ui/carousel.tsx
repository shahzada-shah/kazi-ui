"use client";

import { CarouselBase, type CarouselBaseProps } from "./parts/carousel-base";

export type CarouselProps = CarouselBaseProps;

export function Carousel(props: CarouselProps) {
  return <CarouselBase {...props} />;
}
