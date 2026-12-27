"use client";

import { useContext, useMemo, type ReactNode } from "react";
import { IconContext, type IconDefaults } from "./icon-context";

export { IconContext };

export type IconProviderProps = IconDefaults & {
  /** Everything that follows it. */
  children?: ReactNode;
};

/** Sets how the icons in it look, once. An icon's own options still win, and one inside another only changes what it says. */
export function IconProvider({
  size,
  weight,
  variant,
  strokeWidth,
  absoluteStrokeWidth,
  corners,
  mirrored,
  children,
}: IconProviderProps) {
  const around = useContext(IconContext);
  const all = useMemo(() => {
    const own = Object.entries({
      size,
      weight,
      variant,
      strokeWidth: strokeWidth ?? (weight && null),
      absoluteStrokeWidth,
      corners,
      mirrored,
    }).filter(([, value]) => value !== undefined);
    return { ...around, ...Object.fromEntries(own.map(([key, value]) => [key, value ?? undefined])) };
  }, [around, size, weight, variant, strokeWidth, absoluteStrokeWidth, corners, mirrored]);
  return <IconContext.Provider value={all}>{children}</IconContext.Provider>;
}
