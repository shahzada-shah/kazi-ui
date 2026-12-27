import * as React from "react";
import { drawIcon, lineLook, type Icon, type IconArt, type IconProps } from "./icon";

/** What an `IconProvider` sets for every icon in it. */
export type IconDefaults = Pick<
  IconProps,
  "size" | "weight" | "variant" | "strokeWidth" | "absoluteStrokeWidth" | "corners" | "mirrored"
>;

const NONE: IconDefaults = {};

/** What icons fall back to. A server component has no context, so an icon drawn there goes by its own options. */
export const IconContext = /*#__PURE__*/ (
  React.createContext as typeof React.createContext | undefined
)?.<IconDefaults>(NONE) as React.Context<IconDefaults>;

const useDefaults = IconContext ? () => React.useContext(IconContext) : () => NONE;

/** The options of an icon, along with what is set around it. Its own win. */
export function useIconLook<P extends IconDefaults>(props: P): P {
  const defaults = useDefaults();
  if (defaults === NONE) return props;
  const all: P = { ...defaults, ...props };
  for (const key in defaults)
    if (all[key as keyof IconDefaults] === undefined)
      Object.assign(all, { [key]: defaults[key as keyof IconDefaults] });
  // A weight of its own also wins over a width that is set around it.
  if (props.weight && props.strokeWidth === undefined) all.strokeWidth = undefined;
  return all;
}

/** For an icon that draws itself part by part: what its lines need, its variant, and what is left for the frame. */
export function useLines<P extends IconDefaults>(props: P) {
  const { weight, strokeWidth, absoluteStrokeWidth, corners, variant = "outline", ...frame } = useIconLook(props);
  return { line: lineLook({ weight, strokeWidth, absoluteStrokeWidth, corners, size: frame.size }), variant, frame };
}

/** What an icon of your own is drawn from: the `d` of its paths. Give the lines, the filled shape, or both. */
export type IconDrawing = Partial<Omit<IconArt, "name">>;

/** Makes an icon from paths of your own. It takes the same options as the others, and follows an `IconProvider`. */
export function createIcon(name: string, { line = "", solid = "", ...rest }: IconDrawing): Icon {
  const art = { name, solid, line, ...rest };
  const Drawn: Icon = (props) => drawIcon(art, useIconLook(props));
  Drawn.displayName = `${name}Icon`;
  Drawn.art = art;
  return Drawn;
}

/** The short way the drawings use. */
export const icon = (name: string, solid: string, line: string, dots?: string, tone?: string, directional?: boolean) =>
  createIcon(name, { solid, line, dots, tone, directional });
