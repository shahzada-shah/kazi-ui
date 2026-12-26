import type { ComponentProps } from "react";

export type IconVariant = "outline" | "solid";
export type IconWeight = "light" | "regular" | "bold";
export type IconSize = number | string;

export type IconProps = Omit<ComponentProps<"svg">, "children" | "width" | "height"> & {
  /** Drawn with lines, or filled in. */
  variant?: IconVariant;
  /** How wide and tall it is, in pixels, or with a unit such as `"1em"`. */
  size?: IconSize;
  /** How thick the lines are. Solid icons stay as they are. */
  weight?: IconWeight;
  /** What it means, for screen readers. Leave it out beside words that say the same, and it is hidden from them. */
  label?: string;
};

export type Icon = {
  (props: IconProps): React.JSX.Element;
  displayName?: string;
  /** What it is drawn from. */
  art: IconArt;
};

export type IconArt = { name: string; solid: string; line: string; dots?: string };

export const lineWidths: Record<IconWeight, number> = { light: 1.2, regular: 1.5, bold: 2 };

/** The frame every icon shares: its size, its color and what it is called. */
export function IconFrame({ size = 24, label, ...props }: Omit<ComponentProps<"svg">, "width" | "height"> & { size?: IconSize; label?: string }) {
  const named = label ?? props["aria-label"];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      role={named ? "img" : undefined}
      aria-label={named}
      aria-hidden={named || props["aria-labelledby"] ? undefined : true}
      {...props}
    />
  );
}

/** The lines are one path, so a color you can see through stays even where they cross. */
export function Lines({ art, weight = "regular" }: { art: IconArt; weight?: IconWeight }) {
  return (
    <>
      <path d={art.line} stroke="currentColor" strokeWidth={lineWidths[weight]} strokeLinecap="round" strokeLinejoin="round" />
      {art.dots && <path d={art.dots} fill="currentColor" />}
    </>
  );
}

/** Makes a component from path data. It has no state and no effects, so it also works in a server component. */
export function icon(name: string, solid: string, line: string, dots?: string): Icon {
  const art = { name, solid, line, dots };
  const Drawn: Icon = ({ variant = "outline", weight, ...props }) => (
    <IconFrame {...props}>{variant === "solid" ? <path d={art.solid} fill="currentColor" /> : <Lines art={art} weight={weight} />}</IconFrame>
  );
  Drawn.displayName = `${name}Icon`;
  Drawn.art = art;
  return Drawn;
}
