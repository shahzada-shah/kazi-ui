"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { useInView } from "@/hooks/use-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import { drawSwell, glassFor, type Glass, type Palette } from "../swell-engine";

export type SwellOrigin = keyof typeof sides | "center" | number;

/** Each side as an angle, clockwise from the top. */
const sides = {
  top: 0,
  "top-right": 45,
  right: 90,
  "bottom-right": 135,
  bottom: 180,
  "bottom-left": 225,
  left: 270,
  "top-left": 315,
};

export type SwellBaseProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** Its width and height in pixels. */
    size?: number;
    /** How fast the ripples travel. 2 is twice as fast, 0 holds them still, and below 0 they go back. A new speed eases in. */
    speed?: number;
    /** How tall the ripples are, from 0 for a smooth ball to 2. */
    depth?: number;
    /**
     * Where the ripples come from: a side, a corner, or the center, where they spread as rings.
     * A number is an angle in degrees, clockwise from the top. A new place eases in.
     */
    from?: SwellOrigin;
    /** What it stands for, such as “Assistant is thinking”. Left out, screen readers skip it. */
    label?: string;
  };

type Drawing = {
  glass?: Glass;
  /** Listens to the canvas, and gives back how to stop. */
  listen?: (canvas: HTMLCanvasElement, still: boolean) => () => void;
  /** Asked on every frame for what the glass needs, and how much livelier it is, from 0 to 1. */
  step?: (
    seconds: number,
    still: boolean,
    dark: number,
    canvas: HTMLCanvasElement,
  ) => { palette?: Palette; extra: Record<string, number | number[]>; loud: number };
  /** The still picture shown until the first drawing. */
  fallback?: string;
};

/** Seconds a ripple takes to reach the place of the next one. */
const SECONDS_EACH = 2;
/** Where everything starts: two ripples in view, and the light between them. */
const START = { travel: 0.5, time: 8 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Draws a swell. The component around it says which glass it is made of. */
export function SwellBase({
  glass,
  listen,
  step,
  fallback = clear,
  size = 128,
  speed = 1,
  depth = 1,
  from = "top-left",
  label,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SwellBaseProps & Drawing) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const inView = useInView(canvas);
  const still = useReducedMotion();
  const [drawn, setDrawn] = useState(false);

  /** What the drawing loop reads, so a new setting does not restart it. */
  const now = useRef({ speed, depth, from, step });
  useEffect(() => {
    now.current = { speed, depth, from, step };
  });

  /** Kept between restarts, so it carries on where it was. */
  const memory = useRef({
    ...START,
    speed,
    dark: -1,
    angle: angleOf(from) ?? sides["top-left"],
    center: from === "center" ? 1 : 0,
  });

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen || !inView) return;

    // Past this it only gets slower, not sharper.
    const pixels = clamp(Math.round(size * Math.min(2, window.devicePixelRatio || 1)), 1, 1024);
    element.width = pixels;
    element.height = pixels;
    const computed = getComputedStyle(element);

    const stop = listen?.(element, still);

    let frame = 0;
    let last = performance.now();
    let shown = "";

    function draw(time: number) {
      const { speed, depth, from, step: ask } = now.current;
      const state = memory.current;
      const seconds = clamp((time - last) / 1000, 0, 0.1);
      last = time;

      state.speed += ((still ? 0 : speed) - state.speed) * Math.min(1, seconds * 5);
      if (still || (!speed && Math.abs(state.speed) < 0.01)) state.speed = 0;

      // The first picture is right away in the colors of the page. After that a change fades.
      const dark = onDark(element!, computed) ? 1 : 0;
      state.dark =
        still || state.dark < 0 || Math.abs(dark - state.dark) < 0.01
          ? dark
          : state.dark + (dark - state.dark) * Math.min(1, seconds * 10);

      const { palette, extra, loud } = ask?.(seconds, still, state.dark, element!) ?? {
        palette: undefined,
        extra: {},
        loud: 0,
      };
      const moved = seconds * state.speed * (1 + loud);
      state.travel += moved / SECONDS_EACH;
      state.time += moved;

      // The ripples turn the short way around to a new side.
      const ease = still ? 1 : Math.min(1, seconds * 5);
      const target = angleOf(from);
      const turn = target === undefined ? 0 : ((((target - state.angle) % 360) + 540) % 360) - 180;
      state.angle += Math.abs(turn) < 0.05 ? turn : turn * ease;
      const toCenter = (from === "center" ? 1 : 0) - state.center;
      state.center += Math.abs(toCenter) < 0.002 ? toCenter : toCenter * ease;

      const tall = clamp(depth, 0, 2) * (1 + loud * 0.9);

      // While nothing changes, the last picture stays.
      const picture = `${tall.toFixed(3)} ${state.angle} ${state.center} ${state.travel} ${state.dark} ${JSON.stringify(extra)}`;
      if (picture !== shown) {
        shown = picture;
        const works = drawSwell(
          pen!,
          {
            palette: palette ?? glassFor(state.dark),
            travel: state.travel,
            time: state.time,
            depth: tall,
            from: state.angle,
            center: state.center,
          },
          glass,
          extra,
        );
        if (!works) return;
        setDrawn(true);
      }
      frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      stop?.();
    };
  }, [inView, still, size, glass, listen]);

  const attributes = look({ accent, theme, motion, corners });

  return (
    <span
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      {...attributes}
      className={cn("moves relative inline-block size-(--swell) shrink-0 rounded-full", className)}
      style={{ "--swell": `${size}px`, ...attributes.style, ...style } as CSSProperties}
      {...props}
    >
      {/* Until the first picture, and where there is no WebGL. */}
      {!drawn && <span className={cn("absolute inset-[5.5%] rounded-full", fallback)} />}
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </span>
  );
}

const clear =
  "bg-[radial-gradient(circle_at_35%_22%,#ffffff,#e4e4e6_55%,#cfcfd2)] dark:bg-[radial-gradient(circle_at_35%_22%,#4a4a4c,#141415_50%,#242426)]";

/** The angle a side stands for. The center has none. */
const angleOf = (from: SwellOrigin) => (from === "center" ? undefined : typeof from === "number" ? from : sides[from]);

/** Whether it sits on a dark page: by the nearest theme, or else by what the page tells the browser. */
function onDark(element: Element, { colorScheme }: CSSStyleDeclaration) {
  const theme = element.closest("[data-theme]")?.getAttribute("data-theme");
  if (theme === "dark" || theme === "light") return theme === "dark";
  if (!colorScheme.includes("dark")) return false;
  return !colorScheme.includes("light") || matchMedia("(prefers-color-scheme: dark)").matches;
}
