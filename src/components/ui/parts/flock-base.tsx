"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useInView } from "@/hooks/use-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import {
  between,
  build,
  drawFlock,
  MOST,
  newFlock,
  send,
  type Flock,
  type FlockPicture,
  type FlockShape,
  type Force,
} from "../flock-engine";

export type FlockBaseProps = Omit<ComponentProps<"div">, "children"> &
  Omit<Look, "theme" | "motion" | "corners"> & {
    /** How many points there are, up to 24,000. Left out, it picks a number that suits the size. */
    points?: number;
    /** How wide a point is, in pixels. Left out, it suits the shape. */
    dot?: number;
    /** How fast it turns. 2 is twice as fast, and 0 holds it still. A new speed eases in. */
    speed?: number;
    /** How much of the box it fills. Above 1 it runs past the edges. */
    zoom?: number;
    /**
     * How far along something is, from 0 to 1. The shape builds itself from dust, from the bottom up.
     * With a label, screen readers hear how far it is.
     */
    progress?: number;
    /** What it stands for, such as “Our network”. Left out, screen readers skip it. */
    label?: string;
  };

/** What a flock with more to it changes on a frame. */
export type FlockStep = Partial<Pick<FlockPicture, "lean" | "down" | "lamp">> & {
  extra: Record<string, number[]>;
  grow?: number;
  /** How much livelier the surface is, from 0 to 1. */
  loud?: number;
};

type Drawing = {
  /** Where the points go. */
  shape: () => FlockShape;
  force?: Force;
  /** Asked on every frame. `unit` is how many pixels of the page 1 is. */
  step?: (seconds: number, canvas: HTMLCanvasElement, unit: number, still: boolean) => FlockStep;
  /** What lies over it, such as names. */
  children?: ReactNode;
};

/** Seconds from one shape to the next. */
const MOVE = 1.5;
/** Where the turning starts, so a still picture shows a good side. */
const START = 2;

/** Draws a flock. Points are light, so it is always dark and brings its own surface, for pages that are not. The component around it says which shapes there are. */
export function FlockBase({
  shape,
  force,
  step,
  points,
  dot,
  speed = 1,
  zoom = 1,
  progress,
  label,
  accent,
  className,
  children,
  ...props
}: FlockBaseProps & Drawing) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const inView = useInView(canvas);
  const still = useReducedMotion();

  /** What the drawing loop reads, so a new setting does not restart it. */
  const now = useRef({ shape, step, points, dot, speed, zoom, progress });
  useEffect(() => {
    now.current = { shape, step, points, dot, speed, zoom, progress };
  });

  /** Kept between restarts, so it carries on where it was. */
  const memory = useRef({ flock: null as Flock | null, time: START, speed, zoom, count: 0, dot: 0 });

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen || !inView) return;
    const computed = getComputedStyle(element);
    const state = memory.current;

    let frame = 0;
    let last = performance.now();
    let shown = "";
    let color = { name: "", parts: [0, 0, 0, 1] };

    function draw(time: number) {
      const { shape, step, points, dot, speed, zoom, progress } = now.current;
      const seconds = Math.min(0.1, Math.max(0, (time - last) / 1000));
      last = time;

      const sharp = Math.min(2, window.devicePixelRatio || 1);
      const [width, height] = [element!.clientWidth, element!.clientHeight];
      const [wide, tall] = [width, height].map((side) => Math.max(1, Math.round(side * sharp)));
      if (element!.width !== wide || element!.height !== tall) {
        Object.assign(element!, { width: wide, height: tall });
        shown = "";
      }

      const ease = still ? 1 : Math.min(1, seconds * 5);
      state.speed += (speed - state.speed) * ease;
      state.zoom += (zoom - state.zoom) * ease;
      if (!still) state.time += seconds * state.speed;

      const to = shape();
      const flock = (state.flock ??= newFlock(to, still && progress === undefined ? 1 : 0));
      if (flock.to !== to) {
        send(flock, to, state.time);
        shown = "";
      }
      if (progress === undefined) {
        flock.along = still ? 1 : Math.min(1, flock.along + seconds / MOVE);
      } else {
        const goal = Math.min(1, Math.max(0, progress));
        if (!flock.rise && goal !== flock.along) build(flock);
        const left = goal - flock.along;
        flock.along = Math.abs(left) < 0.001 ? goal : flock.along + left * (still ? 1 : Math.min(1, seconds * 3.5));
      }

      const [far, high] = [0, 1].map((side) => between(flock, ({ reach }) => reach[side]));
      const unit = Math.min(width / 2 / far, height / 2 / high) * 0.88 * state.zoom;
      const { extra, grow = 1, loud = 0, ...moved } = step?.(seconds, element!, unit, still) ?? { extra: {} };
      if (color.name !== computed.color) color = { name: computed.color, parts: channels(computed.color) };

      const enough = Math.min(MOST, Math.max(0, points ?? to.count ?? Math.min(18000, 500 + unit * unit * 0.5)));
      const across = dot ?? (to.dot ? Math.min(7, Math.max(1, to.dot * unit)) : 1.35);
      const soon = still || !state.count ? 1 : Math.min(1, seconds * 4);
      state.count += (enough - state.count) * soon;
      state.dot += (across - state.dot) * soon;
      const count = Math.round(state.count);

      // Without movement, only something new needs drawing.
      const picture = still ? `${color.name} ${unit} ${count} ${across} ${flock.along} ${JSON.stringify(extra)}` : "";
      if (!still || picture !== shown) {
        shown = picture;
        const [red, green, blue, solid] = color.parts;
        // Where there is no WebGL nothing is drawn, and the names over it still find their place.
        drawFlock(
          pen!,
          flock,
          // A smaller one has fewer and finer points, so it stays light, and the last of it fades.
          {
            time: state.time,
            count: Math.round(count * Math.min(1, grow)),
            dot: state.dot * sharp * Math.sqrt(grow),
            wave: 0.05 + loud * 0.16,
            unit: unit * sharp * grow,
            color: [red, green, blue, solid * Math.min(1, grow * 3)],
            ...moved,
          },
          force,
          extra,
        );
      }
      frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [inView, still, force]);

  const { style, ...attributes } = look({ accent, theme: "dark" });

  return (
    <div
      {...(!label
        ? { "aria-hidden": !children || undefined }
        : { "aria-label": label, role: children ? "group" : "img" })}
      {...(label &&
        progress !== undefined && {
          role: "progressbar",
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-valuenow": Math.round(Math.min(1, Math.max(0, progress)) * 100),
        })}
      {...attributes}
      {...props}
      className={cn(
        "relative h-80 w-full rounded-2xl bg-[var(--surface,#141414)] text-[color:var(--tone,var(--foreground,#ededed))]",
        className,
      )}
      style={{ ...style, ...props.style }}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      {children}
    </div>
  );
}

/** Any color the page can name, as four numbers from 0 to 1. The browser works it out. */
function channels(name: string) {
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  pen.fillStyle = name;
  pen.fillRect(0, 0, 1, 1);
  return [...pen.getImageData(0, 0, 1, 1).data].map((channel) => channel / 255);
}
