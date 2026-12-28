import type { CSSProperties } from "react";
import "./look.css";

export type HexColor = `#${string}`;

/** The four things people can change about any component without touching its code. */
export type Look = {
  /** The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. */
  accent?: "blue" | "violet" | "pink" | "orange" | "green" | "teal" | HexColor;
  /** Light or dark, whatever the page around it is. */
  theme?: "light" | "dark";
  /** How it moves. All of it stops for people who ask their device for less movement. */
  motion?: "none" | "press" | "lift" | "bounce" | "shine";
  /** The shape of the corners. */
  corners?: "pill" | "rounded" | "square";
};

/** Three named looks for a page or a part of it. They need `looks.css`. Without one, it is the look every component starts with. */
export type LookName = "sheer" | "girder" | "hearth";

/**
 * Turns a look into attributes for any element: `<div {...look({ accent: "violet" })}>`.
 * Everything inside follows, and the closest one wins. The rules are in look.css.
 * `name` picks a named look, for a page or a part of it: `<main {...look({ name: "hearth" })}>`.
 */
export function look({ name, accent, theme, motion, corners }: Look & { name?: LookName }) {
  const custom = accent?.startsWith("#") ? deepen(accent as HexColor) : undefined;
  return {
    /** Marks a Kazi UI component, for the styles in the npm package. */
    "data-kazi": "",
    "data-look": name,
    "data-accent": custom ? "custom" : accent,
    "data-theme": theme,
    "data-motion": motion,
    "data-corners": corners,
    style: custom
      ? ({
          "--accent": custom,
          "--accent-foreground": luminance(custom) > MID ? "#0a0a0a" : "#ffffff",
        } as CSSProperties)
      : undefined,
  };
}

/** The lightest color white text reads on, at 4.5 to 1. */
const MID = 0.183;

/** Makes a mid tone a little deeper, so it can carry white text. Light and dark colors stay as they are. */
export function deepen(hex: HexColor): HexColor {
  const light = luminance(hex);
  if (light <= MID || light > 0.3) return hex;
  const channels = toRgb(hex).map((channel) => {
    const linear = toLinear(channel) * (MID / light);
    const value = linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
    // Rounded down, so it never ends up a touch too light.
    return Math.floor(value * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

/** How light a color looks, from 0 to 1. */
export function luminance(hex: HexColor) {
  const [r, g, b] = toRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const toRgb = (hex: HexColor) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);

const toLinear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
