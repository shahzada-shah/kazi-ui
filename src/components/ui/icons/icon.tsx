import type { ComponentProps } from "react";

export type IconVariant = "outline" | "solid" | "duotone";
export type IconWeight = "thin" | "light" | "regular" | "bold";
export type IconSize = number | string;
/** How lines end and meet. */
export type IconCorners = "rounded" | "sharp";
export type IconFlip = "horizontal" | "vertical" | "both";

export type IconProps = Omit<ComponentProps<"svg">, "children" | "width" | "height" | "rotate" | "strokeWidth"> & {
  /** Drawn with lines, or filled in. `duotone` still works, and leaves this package in a later version. */
  variant?: IconVariant;
  /** How wide and tall it is, in pixels, or with a unit such as `"1em"`. */
  size?: IconSize;
  /** How thick the lines are. Solid icons stay as they are. */
  weight?: IconWeight;
  /** How thick the lines are, as a number. It wins over the weight. */
  strokeWidth?: number;
  /** Keeps the lines as thick as at 24 pixels, however large it is. Without it, they grow along. */
  absoluteStrokeWidth?: boolean;
  /** Round ends and corners of its lines, or straight ones. Solid icons stay as they are. */
  corners?: IconCorners;
  /** Turns it this many degrees to the right. */
  rotate?: number;
  /** Mirrors it from left to right, from top to bottom, or both. It is mirrored first, and turned after that. */
  flip?: IconFlip;
  /** Whether it points the other way where people read from the right. Arrows and others that point do so by themselves. */
  mirrored?: boolean;
  /** What it means, for screen readers. Leave it out beside words that say the same, and it is hidden from them. */
  label?: string;
};

export type Icon = {
  (props: IconProps): React.JSX.Element;
  displayName?: string;
  /** What it is drawn from. */
  art: IconArt;
};

export type IconArt = {
  name: string;
  /** The shape, filled in. */
  solid: string;
  /** The lines. */
  line: string;
  /** Small filled parts that go with the lines. */
  dots?: string;
  /**
   * The quiet fill behind the lines in duotone.
   * @deprecated Duotone leaves this package in a later version. Use `solid` or `line`.
   */
  tone?: string;
  /** Whether it points somewhere, so it turns around where people read from the right. */
  directional?: boolean;
  /** How wide and tall the square is it is drawn on. */
  grid?: number;
};

export const lineWidths: Record<IconWeight, number> = { thin: 1, light: 1.2, regular: 1.5, bold: 2 };

/** How thick the lines are: a number, or the weight. */
export const thickness = (weight: IconWeight = "regular", strokeWidth?: number) => strokeWidth ?? lineWidths[weight];

/** How much of the color the back of a duotone icon has. */
export const TONE = 0.18;

/** What a line needs: its width, its ends and its corners. */
export function lineLook(
  {
    weight,
    strokeWidth,
    absoluteStrokeWidth = false,
    corners = "rounded",
    size = 24,
  }: Pick<IconProps, "weight" | "strokeWidth" | "absoluteStrokeWidth" | "corners" | "size">,
  grid = 24,
) {
  const width = thickness(weight, strokeWidth);
  // A size with a unit is only known on the screen, so there the browser keeps the line as it is.
  const pixels = /^[\d.]+(px)?$/.test(String(size)) ? parseFloat(String(size)) : 0;
  const scaled = absoluteStrokeWidth && pixels ? (width * grid) / pixels : (width * grid) / 24;
  const sharp = corners === "sharp";
  return {
    stroke: "currentColor",
    strokeWidth: absoluteStrokeWidth && !pixels ? width : Math.round(scaled * 1000) / 1000,
    strokeLinecap: sharp ? "square" : "round",
    strokeLinejoin: sharp ? "miter" : "round",
    vectorEffect: absoluteStrokeWidth && !pixels ? "non-scaling-stroke" : undefined,
  } as const;
}

/** The frame every icon shares: its size, its color, how it is turned and what it is called. */
export function IconFrame({
  size = 24,
  label,
  rotate = 0,
  flip,
  mirrored,
  grid = 24,
  children,
  ...props
}: Omit<ComponentProps<"svg">, "width" | "height" | "rotate"> &
  Pick<IconProps, "size" | "label" | "rotate" | "flip" | "mirrored"> & { grid?: number }) {
  const named = label ?? props["aria-label"];
  const middle = `${grid / 2} ${grid / 2}`;
  const turned = [
    rotate % 360 !== 0 && `rotate(${rotate % 360} ${middle})`,
    flip &&
      `matrix(${flip === "vertical" ? 1 : -1} 0 0 ${flip === "horizontal" ? 1 : -1} ${flip === "vertical" ? 0 : grid} ${flip === "horizontal" ? 0 : grid})`,
  ]
    .filter(Boolean)
    .join(" ");
  // Direction and the styles set --icon-mirror to -1 where people read from the right.
  const drawn = mirrored ? (
    <g style={{ transform: "scaleX(var(--icon-mirror, 1))", transformOrigin: `${grid / 2}px ${grid / 2}px` }}>
      {children}
    </g>
  ) : (
    children
  );
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${grid} ${grid}`}
      width={size}
      height={size}
      fill="none"
      role={named ? "img" : undefined}
      aria-label={named}
      aria-hidden={named || props["aria-labelledby"] ? undefined : true}
      // A corner that is turned stands out of the square.
      overflow={rotate % 90 === 0 ? undefined : "visible"}
      {...props}
    >
      {turned ? <g transform={turned}>{drawn}</g> : drawn}
    </svg>
  );
}

/** Draws an icon. The lines are one path, so a color you can see through stays even where they cross. */
export function drawIcon(
  art: IconArt,
  {
    variant = "outline",
    weight,
    strokeWidth,
    absoluteStrokeWidth,
    corners,
    mirrored = art.directional,
    ...props
  }: IconProps,
) {
  const filled = art.solid && (variant === "solid" || !(art.line || art.dots));
  return (
    <IconFrame mirrored={mirrored} grid={art.grid} {...props}>
      {variant === "duotone" && art.tone && <path d={art.tone} fill="currentColor" opacity={TONE} />}
      {filled ? (
        <path d={art.solid} fill="currentColor" />
      ) : (
        art.line && (
          <path
            d={art.line}
            {...lineLook({ weight, strokeWidth, absoluteStrokeWidth, corners, size: props.size }, art.grid)}
          />
        )
      )}
      {!filled && art.dots && <path d={art.dots} fill="currentColor" />}
    </IconFrame>
  );
}

/** Makes one of the few icons components draw themselves. It keeps its look, whatever an IconProvider around it says. */
export function icon(name: string, solid: string, line: string, dots?: string, tone?: string): Icon {
  const art = { name, solid, line, dots, tone };
  const Drawn: Icon = (props) => drawIcon(art, props);
  Drawn.displayName = `${name}Icon`;
  Drawn.art = art;
  return Drawn;
}
