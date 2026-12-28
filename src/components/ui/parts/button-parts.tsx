"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useFloating } from "@/hooks/use-floating";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import type { ButtonSize, ButtonVariant } from "./button-props";

/* What every button is drawn with: its colors, its shape, and the small things inside it. */

export const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";
const SPRING = "cubic-bezier(0.34, 1.9, 0.64, 1)";

/** How long a small change takes, by name. */
export const paces = { slow: 520, normal: 300, fast: 160 };

/* ---------- Groups ---------- */

type Group = { variant: ButtonVariant; size: ButtonSize; vertical: boolean; disabled: boolean };
/** Set by a group, so the buttons in it join up. */
export const InGroup = createContext<Group | null>(null);

/** The surface the buttons of a group share. */
export const groupShape = ({ variant, size, vertical }: Omit<Group, "disabled">) =>
  cn(
    "isolate inline-flex max-w-full align-middle font-medium select-none",
    sizes[size],
    vertical && "flex-col",
    {
      solid: "overflow-clip rounded-(--btn-corner-out) bg-(--btn-solid) [--item:var(--btn)]",
      soft: "rounded-(--btn-corner-out) bg-(--btn-soft) p-[3px] [--item:calc(var(--btn)-6px)]",
      outline:
        "rounded-(--btn-corner-out) border border-(--btn-line) bg-(--btn-panel) p-[2px] [--item:calc(var(--btn)-6px)]",
      quiet: "[--item:var(--btn)]",
    }[variant],
  );

/** A tall group cannot be a pill, so its corners stop growing. A solid one is cut straight at each hairline. */
export const groupCorners = (vertical: boolean, straight = false) => {
  const out = vertical ? "min(1.125rem, var(--corner, 9999px))" : "var(--corner, 9999px)";
  return {
    "--btn-corner-out": out,
    "--btn-corner-in": straight ? "0px" : `max(2px, calc(${out} - 3px))`,
  } as CSSProperties;
};

/** A hairline before each button but the first. It steps aside for the one under the pointer, and for one that is on. */
export const divider = ({ variant, vertical }: Pick<Group, "variant" | "vertical">) =>
  cn(
    "relative before:pointer-events-none before:absolute before:transition-opacity before:duration-200",
    vertical ? "not-first:before:-top-px not-first:before:h-px" : "not-first:before:-start-px not-first:before:w-px",
    variant === "solid"
      ? cn(
          "not-first:before:bg-[color-mix(in_srgb,var(--btn-on)_22%,transparent)]",
          vertical
            ? "not-first:before:inset-x-0 not-first:before:top-0"
            : "not-first:before:inset-y-0 not-first:before:start-0",
        )
      : cn(
          "not-first:before:bg-(--btn-line) hover:before:opacity-0 [:hover+&]:before:opacity-0 aria-pressed:before:opacity-0 aria-checked:before:opacity-0 [[aria-pressed=true]+&]:before:opacity-0 [[aria-checked=true]+&]:before:opacity-0",
          vertical ? "not-first:before:inset-x-2.5" : "not-first:before:inset-y-[28%]",
        ),
  );

export const segment = (variant: ButtonVariant) =>
  variant === "solid"
    ? "text-(--btn-on) hover:bg-[color-mix(in_srgb,var(--btn-on)_12%,transparent)] [--press-scale:1]"
    : variant === "quiet"
      ? "text-(--btn-muted) hover:bg-(--btn-soft) hover:text-(--btn-tone)"
      : "text-(--btn-tone) hover:bg-(--btn-soft-hover)";

/* ---------- Surfaces ---------- */

/** A surface with a border that catches the light. Give it `--fill`, which has to be a color you cannot see through. */
export const edged = "kazi-see border border-transparent [background:var(--edged)]";

/** A line around a surface that is not there until it is asked for. */
export const outlined = "pointer-events-none absolute -inset-px rounded-[inherit] border border-(--btn-tone)";

/** Numbers, keys and other facts, all as wide as each other. */
export const fact = "font-mono text-[0.85em] font-normal tracking-tight tabular-nums";

/* ---------- Shape and color ---------- */

/** The same heights as a dropdown, so the two line up in a toolbar. */
export const sizes = {
  small: "text-[0.8125rem] [--btn:2rem] [--pad:0.75rem]",
  medium: "text-sm [--btn:2.5rem] [--pad:1rem]",
  large: "text-base [--btn:2.875rem] [--pad:1.25rem]",
};

const variants = {
  solid: "bg-(--btn-solid) text-(--btn-on) hover:bg-[color-mix(in_srgb,var(--btn-solid)_86%,transparent)]",
  soft: "bg-(--btn-soft) text-(--btn-tone) hover:bg-(--btn-soft-hover)",
  outline: "border border-(--btn-line) bg-(--btn-panel) text-(--btn-tone) hover:border-(--btn-faint)",
  quiet: "text-(--btn-muted) hover:bg-(--btn-soft) hover:text-(--btn-tone)",
};

/** No ring on a press. A thin line while someone moves with the keyboard. */
export const line =
  "outline-none focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--btn-muted)";
export const lineInside =
  "outline-none focus-visible:outline-1 focus-visible:-outline-offset-3 focus-visible:outline-solid focus-visible:outline-current";

const mix = (color: string, amount: number) => `color-mix(in srgb, ${color} ${amount}%, transparent)`;

/** Six colors that tell things apart. They say nothing about good or bad. */
const hueColors = {
  "--btn-hue-1": "var(--hue-1, light-dark(#0b66d0, #5aa9ff))",
  "--btn-hue-2": "var(--hue-2, light-dark(#7446e0, #a892ff))",
  "--btn-hue-3": "var(--hue-3, light-dark(#0b7a70, #3cc9b4))",
  "--btn-hue-4": "var(--hue-4, light-dark(#c22a76, #f07ab8))",
  "--btn-hue-5": "var(--hue-5, light-dark(#ad5209, #f0a35e))",
  "--btn-hue-6": "var(--hue-6, light-dark(#17733f, #62cf8f))",
};
const hues = Object.keys(hueColors);

/** The color of the first, second, third thing and so on. After six they start again. */
export const hue = (index: number) => `var(${hues[index % hues.length]})`;

/** Always the same color for the same name. */
export const hueOf = (name: string) => {
  let sum = 7;
  for (const letter of name) sum = (sum * 31 + letter.codePointAt(0)!) >>> 0;
  return hue(sum);
};

/** Its colors, from the theme around it: Kazi UI's, one that follows shadcn/ui, or the browser's own. */
export function buttonColors(themed: boolean, accented: boolean, danger = false): CSSProperties {
  const text = "var(--foreground, CanvasText)";
  const red = "var(--danger, var(--destructive, light-dark(#c02a2a, #ff8080)))";
  const panel = themed ? "var(--surface)" : "var(--surface, var(--background, Canvas))";
  const tone = danger ? red : `var(--tone, ${text})`;
  return {
    "--btn-text": text,
    "--btn-red": red,
    "--btn-green": "var(--success, light-dark(#17733f, #62cf8f))",
    "--btn-amber": "var(--warning, light-dark(#8f5600, #eeb257))",
    // What is going on now, and what a chart draws. An accent takes its place.
    "--btn-live": danger ? red : "var(--tone, var(--live, light-dark(#0b66d0, #5aa9ff)))",
    "--btn-live-solid": danger ? red : "var(--live-solid, var(--live, light-dark(#0b66d0, #5aa9ff)))",
    "--btn-live-on": danger ? panel : `var(--live-on, ${panel})`,
    "--btn-star": "var(--tone, light-dark(#c98a00, #f5c451))",
    ...hueColors,
    "--btn-panel": panel,
    "--btn-solid": danger
      ? red
      : themed
        ? "var(--primary-from, var(--foreground))"
        : "var(--primary-from, var(--primary, CanvasText))",
    "--btn-on": danger || (themed && !accented) ? panel : "var(--primary-foreground, Canvas)",
    "--btn-tone": tone,
    "--btn-muted": danger ? red : mix(text, 64),
    "--btn-faint": mix(tone, 36),
    "--btn-soft": mix(tone, 8),
    "--btn-soft-hover": mix(tone, 13),
    "--btn-on-soft": mix(tone, 16),
    "--btn-line": `var(--look-line, ${mix(tone, 18)})`,
    // A step lighter than the page in the dark, which is how it stands out without a shadow.
    "--btn-float": `color-mix(in srgb, ${panel} 94%, white)`,
    // What holds something: a step down for a field, and a step away for the frame around a panel.
    "--btn-well": `light-dark(color-mix(in srgb, ${panel} 98%, black), color-mix(in srgb, ${panel} 78%, black))`,
    "--btn-shell": `light-dark(color-mix(in srgb, ${panel} 96%, black), color-mix(in srgb, ${panel} 91%, white))`,
    // A border that catches the light: brighter at the top in the dark, and firmer at the foot in the light.
    "--btn-edge": `var(--look-edge, linear-gradient(light-dark(${mix(tone, 11)}, ${mix(tone, 24)}), light-dark(${mix(tone, 21)}, ${mix(tone, 8)})))`,
    "--btn-corner": "var(--corner, 9999px)",
  } as CSSProperties;
}

type Frame = Look & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  danger?: boolean;
  only?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** What goes on the element of any button, on its own or in a group. */
export function useFrame({
  variant = "solid",
  size = "medium",
  danger = false,
  only = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
}: Frame) {
  const group = useContext(InGroup);
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  return {
    group,
    frame: {
      ...attributes,
      className: cn(
        "moves inline-flex max-w-full shrink-0 items-center justify-center gap-[0.5em] font-medium whitespace-nowrap no-underline select-none disabled:cursor-default aria-disabled:cursor-default",
        "disabled:opacity-45 aria-disabled:not-aria-busy:opacity-45 aria-disabled:[--press-scale:1] [&_svg]:size-[1.15em] [&_svg]:shrink-0",
        group
          ? cn(
              divider(group),
              segment(group.variant),
              lineInside,
              "rounded-(--btn-corner-in)",
              group.vertical ? cn("min-h-(--item)", !only && "justify-start") : "h-(--item)",
              danger && group.variant !== "solid" && "text-(--btn-tone)",
              only
                ? group.vertical
                  ? "px-[calc((var(--item)-1.15em)/2)]"
                  : "w-(--item)"
                : "px-[calc(var(--pad)*0.85)]",
            )
          : cn(
              sizes[size],
              variants[variant],
              line,
              "h-(--btn) rounded-(--btn-corner)",
              only ? "w-(--btn)" : "px-(--pad)",
            ),
        className,
      ),
      // In a group the colors are the group's, unless this one differs.
      style: {
        ...((!group || danger || accent || theme) && buttonColors(Boolean(theme), Boolean(accent), danger)),
        ...accented,
        ...style,
      },
    },
  };
}

export function useStill(motion: Look["motion"]) {
  return useReducedMotion() || motion === "none";
}

/* ---------- Inside ---------- */

/** Things that take each other's place. It is as wide as the widest, so the button never changes size. */
export function Stack({
  at,
  still,
  hugs = false,
  className,
  items,
}: {
  at: number;
  still: boolean;
  /** As wide as the one that shows, not the widest. */ hugs?: boolean;
  className?: string;
  items: ReactNode[];
}) {
  return (
    <span className={cn("relative inline-grid items-center justify-items-center", className)}>
      {items.map((child, index) => (
        <span
          key={index}
          aria-hidden={index !== at || undefined}
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center gap-[0.5em]",
            !still &&
              "transition-[opacity,filter,translate,visibility] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]",
            index !== at &&
              cn(
                "invisible opacity-0 blur-[3px]",
                hugs && "absolute",
                index < at ? "-translate-y-[0.4em]" : "translate-y-[0.4em]",
              ),
          )}
        >
          {child}
        </span>
      ))}
    </span>
  );
}

/** Two icons that take each other's place, such as play and pause. One shrinks away as the other grows in. */
export function Swap({
  on,
  still = false,
  off,
  over,
}: {
  on: boolean;
  still?: boolean;
  off: ReactNode;
  over: ReactNode;
}) {
  const side = (shows: boolean) =>
    cn(
      "col-start-1 row-start-1 flex",
      !still &&
        "transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
      !shows && "scale-60 opacity-0",
    );
  return (
    <span aria-hidden className="inline-grid shrink-0 place-items-center">
      <span className={side(!on)}>{off}</span>
      <span className={side(on)}>{over}</span>
    </span>
  );
}

/** An icon and words that change beside it. The two stay together in the middle, and the icon glides to its new place. */
export function Sayings({
  lead,
  at,
  still,
  items,
}: {
  lead?: ReactNode;
  at: number;
  still: boolean;
  items: ReactNode[];
}) {
  const front = useRef<HTMLSpanElement>(null);
  const last = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    const left = front.current?.offsetLeft;
    const from = last.current;
    last.current = left;
    if (still || left === undefined || from === undefined || from === left) return;
    front.current?.animate([{ translate: `${from - left}px` }, { translate: "0" }], { duration: 260, easing: SOFT });
  }, [at, still]);
  return (
    <span className="relative inline-grid items-center justify-items-center">
      {/* Holds room for the longest. */}
      {items.map((item, index) => (
        <span key={index} aria-hidden className="invisible col-start-1 row-start-1 inline-flex h-0 gap-[0.5em]">
          {lead && <span className="w-[1.15em]" />}
          {item}
        </span>
      ))}
      <span className="col-start-1 row-start-1 inline-flex items-center gap-[0.5em]">
        {lead && (
          <span ref={front} className="flex">
            {lead}
          </span>
        )}
        <Stack at={at} still={still} hugs items={items} />
      </span>
    </span>
  );
}

export const Spinner = () => (
  <span
    aria-hidden
    className="inline-block size-[1.05em] shrink-0 animate-spin rounded-full border-[1.5px] border-current/25 border-t-current motion-reduce:[animation-duration:2.4s]"
  />
);

export type Turn = { kind: "fill" | "pop" | "none"; time: number };
export const readTurn = (kind: Turn["kind"], speed: keyof typeof paces | number, still: boolean): Turn => ({
  kind: still ? "none" : kind,
  time: typeof speed === "number" ? Math.max(0, Math.min(speed, 800)) : paces[speed],
});

/** An icon and the one that stands for on. The second fills the first from its middle, or pops in over it. */
export function TurnIcon({
  on,
  off,
  over,
  turn: { kind, time },
}: {
  on: boolean;
  off: ReactNode;
  over: ReactNode;
  turn: Turn;
}) {
  const pop = kind === "pop";
  const hidden: CSSProperties = pop ? { opacity: 0, scale: "0.4" } : { clipPath: "circle(0% at 50% 55%)", opacity: 1 };
  const shown: CSSProperties = pop ? { opacity: 1, scale: "1" } : { clipPath: "circle(75% at 50% 55%)", opacity: 1 };
  const property = pop ? ["scale", "opacity"] : ["clip-path"];
  const transition =
    kind === "none"
      ? "none"
      : property
          .map((name) => `${name} ${Math.round(on ? time : time * 0.6)}ms ${on && pop ? SPRING : SOFT}`)
          .join(", ");
  return (
    <span aria-hidden className="relative inline-grid shrink-0 place-items-center">
      <span
        className="col-start-1 row-start-1 flex"
        style={{
          opacity: on && pop ? 0 : 1,
          transition: kind === "none" ? "none" : `opacity ${Math.round(time / 2)}ms`,
        }}
      >
        {off}
      </span>
      <span
        className="col-start-1 row-start-1 flex"
        style={{ ...(on ? shown : hidden), ...(kind === "none" && !on && { opacity: 0 }), transition }}
      >
        {over}
      </span>
    </span>
  );
}

/** A number that rolls up when it grows and down when it shrinks. `room` keeps space for the values it can have. */
export function Count({
  value,
  room = [],
  still,
  locale = "en-US",
}: {
  value: number;
  room?: number[];
  still: boolean;
  locale?: string;
}) {
  const write = (number: number) =>
    new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(number);
  const text = write(value);
  const now = useRef<HTMLSpanElement>(null);
  const old = useRef<HTMLSpanElement>(null);
  const last = useRef({ value, text });
  useLayoutEffect(() => {
    const before = last.current;
    last.current = { value, text };
    const ghost = old.current;
    if (still || !ghost || before.text === text) return;
    const way = value > before.value ? 1 : -1;
    const timing = { duration: 320, easing: SOFT };
    now.current?.animate(
      [
        { opacity: 0, translate: `0 ${way * 0.9}em` },
        { opacity: 1, translate: "0" },
      ],
      timing,
    );
    ghost.textContent = before.text;
    const gone = ghost.animate(
      [
        { opacity: 1, translate: "0" },
        { opacity: 0, translate: `0 ${way * -0.9}em` },
      ],
      { ...timing, fill: "forwards" },
    );
    gone.onfinish = () => (ghost.textContent = "");
  }, [value, text, still]);
  return (
    <span className="relative inline-grid justify-items-center tabular-nums">
      {room.map((each, index) => (
        <span key={index} aria-hidden className="invisible col-start-1 row-start-1 h-0">
          {write(each)}
        </span>
      ))}
      <span ref={now} className="col-start-1 row-start-1">
        {text}
      </span>
      <span ref={old} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 text-center" />
    </span>
  );
}

/* ---------- A short note beside a button ---------- */

/** Shows a note while the pointer is on something, or the keyboard has reached it. */
export function useNote(on: boolean) {
  const [showing, setShowing] = useState(false);
  return {
    showing: on && showing,
    show: () => setShowing(true),
    hide: () => setShowing(false),
    watch: {
      onPointerEnter: (event: PointerEvent) => event.pointerType !== "touch" && setShowing(true),
      onPointerLeave: () => setShowing(false),
      onFocus: (event: FocusEvent<HTMLElement>) => event.currentTarget.matches(":focus-visible") && setShowing(true),
      onBlur: () => setShowing(false),
    },
  };
}

/** A line of text above everything else on the page. It belongs inside the button, which reads it out as its description. */
export function Note({
  id,
  of,
  showing,
  onLost,
  still,
  children,
}: {
  id: string;
  of: RefObject<HTMLElement | null>;
  showing: boolean;
  onLost: () => void;
  still: boolean;
  children: ReactNode;
}) {
  const panel = useRef<HTMLSpanElement>(null);
  useFloating(panel, showing, {
    onLost,
    align: "center",
    from: () => of.current?.getBoundingClientRect(),
  });
  return (
    <span
      ref={panel}
      id={id}
      popover="manual"
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-auto m-0 hidden max-w-64 rounded-[min(0.625rem,var(--corner,9999px))] border border-(--btn-line) bg-(--btn-float) px-2.5 py-1.5 text-[0.8125rem] leading-snug font-normal whitespace-normal text-(--btn-text) open:block",
        !still &&
          "opacity-0 transition-[opacity,display,overlay] transition-discrete duration-150 open:opacity-100 open:delay-100 starting:open:opacity-0",
      )}
    >
      {children}
    </span>
  );
}
