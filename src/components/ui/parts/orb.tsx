"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { useInView } from "@/hooks/use-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import {
  advance,
  appearance,
  createOrb,
  dotCount,
  dotSize,
  palette,
  tone,
  type Dot,
  type Orb as OrbMemory,
  type Shape,
} from "../thinking-orbs-engine";

/** What every orb takes, whichever states it has. */
export type OrbProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** The orb alone, inside a pill with its label, or inside a ball of glass. */
    variant?: "plain" | "pill" | "glass";
    /** The orb's width and height in pixels, from 16 up. Left out, it is 64, or 28 in a pill. */
    size?: number;
    /** How fast it moves. 2 is twice as fast, and 0 holds it still. */
    speed?: number;
    /** Two or more hex colors that drift across the dots. Left out, they take the text color. */
    colors?: `#${string}`[];
    /** How many dots it is made of. Left out, it picks a number that suits the size. */
    dots?: number;
    /** What it says. Left out, it names the state, such as “Thinking”. */
    label?: string;
    /** Shows the label. A pill does unless you turn it off. Screen readers get it either way. */
    showLabel?: boolean;
  };

type Point = { x: number; y: number };

type Drawing = {
  state: string;
  /** Where the dots of this state go. Asked for on every frame. */
  shape: () => Shape;
  /** What it says when it has no label of its own. */
  name: string;
  /** Lets something else move the dots. `toOrb` turns a place in the window into one on the orb, which reaches from -1 to 1. */
  touch?: (orb: OrbMemory, seconds: number, still: boolean, toOrb: (point: Point) => Point) => (dot: Dot) => Dot;
  /** Makes the canvas larger than the orb, so dots can leave it. */
  roomy?: boolean;
};

/** Draws an orb. The component around it says which states there are. */
export function OrbBase({
  state,
  shape,
  name,
  touch,
  roomy = false,
  variant = "plain",
  size = variant === "pill" ? 28 : 64,
  speed = 1,
  colors,
  dots,
  label,
  showLabel = variant === "pill",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: OrbProps & Drawing) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const inView = useInView(canvas);
  const still = useReducedMotion();
  const count = Math.round(dots ?? dotCount(size));

  /** What the drawing loop reads, so a new state or speed does not restart it. */
  const now = useRef({ state, speed, shape, touch });
  useEffect(() => {
    now.current = { state, speed, shape, touch };
  });
  const shades = colors?.join(" ");

  /** Kept between restarts, so the orb carries on where it was. */
  const memory = useRef(createOrb(state));

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen || !inView) return;

    const sharpness = Math.min(3, window.devicePixelRatio || 1);
    // With room the canvas is larger than the orb, so dots can leave it.
    const pixels = Math.round(size * sharpness * (roomy ? 1.6 : 1));
    element.width = pixels;
    element.height = pixels;
    const computed = getComputedStyle(element);
    const orb = memory.current;
    // Leaves room for the dots at the edge, and more for the glass.
    const reach = size * sharpness * (variant === "glass" ? 0.4 : 0.46);
    const grain = Math.max(0.5 * sharpness, dotSize(reach, count));

    const blend = shades ? palette(shades.split(" ")) : null;

    let frame = 0;
    let last = performance.now();
    let shown = "";

    function toOrb(point: Point) {
      const box = element!.getBoundingClientRect();
      const scale = pixels / box.width / reach;
      return {
        x: (point.x - box.left - box.width / 2) * scale,
        y: (point.y - box.top - box.height / 2) * scale,
      };
    }

    function draw(time: number) {
      frame = requestAnimationFrame(draw);
      const { state, speed, shape, touch } = now.current;
      const seconds = (time - last) / 1000;
      last = time;
      // Without movement, only a new state or color needs drawing.
      const picture = still ? `${state} ${computed.color}` : "";
      if (still && picture === shown) return;
      shown = picture;
      if (still) orb.age = Infinity;

      const move = touch?.(orb, seconds, still, toOrb);
      const dots = advance(orb, seconds, { state, place: shape(), count, speed, still });
      pen!.clearRect(0, 0, pixels, pixels);
      pen!.fillStyle = computed.color;
      for (const dot of dots) {
        const each = move ? move(dot) : dot;
        const [x, y, radius, opacity, bloom] = appearance(each, orb);
        const centerX = pixels / 2 + x * reach;
        const centerY = pixels / 2 + y * reach;
        if (blend) pen!.fillStyle = blend[tone(each, orb)];
        if (bloom > 0.01) {
          pen!.globalAlpha = bloom;
          pen!.beginPath();
          pen!.arc(centerX, centerY, grain * radius * 2.6, 0, Math.PI * 2);
          pen!.fill();
        }
        pen!.globalAlpha = opacity;
        pen!.beginPath();
        pen!.arc(centerX, centerY, grain * radius, 0, Math.PI * 2);
        pen!.fill();
      }
    }

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [inView, still, roomy, size, count, variant, shades]);

  const attributes = look({ accent, theme, motion, corners });
  const pill = variant === "pill";

  return (
    <span
      role="status"
      {...attributes}
      className={cn(
        "inline-flex items-center font-medium gap-[calc(var(--orb)*0.3)] text-[color:var(--tone,inherit)]",
        theme && "text-[color:var(--tone,var(--foreground))]",
        pill && pillStyle,
        pill && !showLabel && "pr-[calc(var(--orb)*0.3)]",
        theme && pill && "bg-(--surface)",
        className,
      )}
      style={{ "--orb": `${size}px`, ...attributes.style, ...style } as CSSProperties}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "relative block size-(--orb) shrink-0 rounded-full",
          !pill && "moves",
          variant === "glass" && glassStyle,
          variant === "glass" && theme && "bg-(--surface)",
        )}
      >
        <canvas
          ref={canvas}
          className={cn(
            "absolute max-w-none",
            roomy ? "pointer-events-none -inset-[30%] size-[160%]" : "inset-0 size-full",
          )}
        />
      </span>
      {showLabel ? (
        <Label text={label ?? name} busy={state !== "done" && state !== "waiting"} />
      ) : (
        <span className="sr-only">{label ?? name}</span>
      )}
    </span>
  );
}

/** Text that swaps softly, while whatever it sits in glides to the new width. */
function Label({ text, busy }: { text: string; busy: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const width = useRef(0);
  const [shown, setShown] = useState({ text, old: "" });
  if (shown.text !== text) setShown({ text, old: shown.text });

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const before = width.current;
    width.current = element.offsetWidth;
    if (!before || before === width.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.animate([{ width: `${before}px` }, { width: `${width.current}px` }], {
      duration: 520,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
  }, [text]);

  return (
    <span ref={box} className="relative inline-block whitespace-nowrap">
      {shown.old && (
        <span
          key={`${shown.old} ${text}`}
          aria-hidden
          className="absolute top-0 left-0 opacity-0 motion-safe:animate-[look-label-out_0.28s_ease-in]"
        >
          {shown.old}
        </span>
      )}
      <span
        key={text}
        className={cn(
          "inline-block",
          shown.old && "motion-safe:animate-[look-label-in_0.5s_cubic-bezier(0.22,1,0.36,1)_0.08s_backwards]",
        )}
      >
        <span className={cn("inline-block", busy && shine)}>{text}</span>
      </span>
    </span>
  );
}

/* Everything is mixed from the text color, so it suits any page, light or dark. */

const pillStyle = [
  "moves rounded-[var(--corner,9999px)] border border-current/10",
  "bg-linear-to-b from-current/7 to-current/3",
  "py-[calc(var(--orb)*0.25)] pr-[calc(var(--orb)*0.55)] pl-[calc(var(--orb)*0.3)]",
  "text-[length:max(0.8125rem,calc(var(--orb)*0.35))] leading-normal tracking-[-0.012em]",
];

/** Light from above, a bright rim and light gathering at the bottom. */
const glassStyle = [
  "bg-[radial-gradient(75%_50%_at_50%_0%,color-mix(in_srgb,currentColor_16%,transparent),transparent),radial-gradient(60%_40%_at_50%_100%,color-mix(in_srgb,currentColor_11%,transparent),transparent),radial-gradient(circle_at_50%_50%,transparent_55%,color-mix(in_srgb,currentColor_6%,transparent))]",
  "shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_9%,transparent),inset_0_1px_1px_color-mix(in_srgb,currentColor_16%,transparent)]",
];

/** A light passing through the words. */
const shine = [
  "bg-[linear-gradient(100deg,color-mix(in_srgb,currentColor_70%,transparent)_35%,currentColor_50%,color-mix(in_srgb,currentColor_70%,transparent)_65%)] bg-[length:200%_100%] bg-clip-text",
  "[-webkit-text-fill-color:transparent] motion-safe:animate-[look-shimmer_2.4s_linear_infinite]",
];
