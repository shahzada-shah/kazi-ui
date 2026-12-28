"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Look } from "@/lib/look";
import { useStill } from "./button-parts";
import { CadSurface, CadZoom, UNIT, useCadView } from "./cad-view";

/** A frame people zoom and move around in. It starts with all of it in view. */
export function CadFrame({
  label,
  size,
  height,
  motion,
  children,
  html,
}: {
  label: string;
  /** How large the drawing is, in pixels. Leave it out for `html`, which is measured. */
  size?: readonly [number, number];
  height: number;
  motion?: Look["motion"];
  children?: ReactNode;
  html?: ReactNode;
}) {
  const inside = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<readonly [number, number]>([640, height]);
  useLayoutEffect(() => {
    const element = inside.current;
    if (!element) return;
    const watch = new ResizeObserver(() => setFound([element.offsetWidth, element.offsetHeight]));
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  const [wide, tall] = size ?? found;
  const cad = useCadView({ bounds: [0, 0, wide / UNIT, tall / UNIT], height, still: useStill(motion), most: 1 });
  return (
    <CadSurface
      cad={cad}
      label={label}
      height={height}
      grab
      crosshair={false}
      corner={<CadZoom cad={cad} />}
      html={html && <div ref={inside}>{html}</div>}
    >
      {children}
    </CadSurface>
  );
}
