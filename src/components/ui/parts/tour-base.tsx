"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  cloneElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { useFloating } from "@/hooks/use-floating";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { shrink, zoomOf } from "@/lib/scale";
import { Button } from "../button";
import { useStill } from "./button-parts";
import { popupShape } from "./popup";
import { dress } from "./dress";

export type TourStep = {
  /** What it points at: a selector such as `#search`, or a ref. Left out, it stands in the middle. */
  target?: string | RefObject<Element | null>;
  title: ReactNode;
  content?: ReactNode;
  side?: "top" | "bottom" | "start" | "end";
};

export type TourBaseProps = Look & {
  /** What it shows, one after the other. */
  steps?: readonly TourStep[];
  /** A button of yours that starts it from the beginning. */
  trigger?: ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void }>;
  /** Whether it runs, when you keep it yourself. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Runs when it starts or ends. `finished` is true once someone went through all of it. */
  onOpenChange?: (open: boolean, finished: boolean) => void;
  /** Which step it is at, from 0, when you keep it yourself. */
  step?: number;
  /** The step it starts with, counted from 0. */
  defaultStep?: number;
  /** Called with the step it goes to, counted from 0. */
  onStepChange?: (step: number) => void;
  /** Darkens the rest of the page. */
  dim?: boolean;
  /** What the buttons say. */
  labels?: { next?: string; back?: string; skip?: string; done?: string };
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

const EDGE = 6;
/** A box with round corners. It runs the other way around, which cuts it out of the shade. */
const round = (left: number, top: number, right: number, bottom: number, by = 10) =>
  `M${left} ${top + by}V${bottom - by}a${by} ${by} 0 0 0 ${by} ${by}H${right - by}a${by} ${by} 0 0 0 ${by} ${-by}V${top + by}a${by} ${by} 0 0 0 ${-by} ${-by}H${left + by}a${by} ${by} 0 0 0 ${-by} ${by}Z`;

export function TourBase({
  steps = [],
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  step,
  defaultStep = 0,
  onStepChange,
  dim = true,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  progress,
}: TourBaseProps & {
  /** Shown over the title, such as how far it is. */
  progress?: (at: number, of: number) => ReactNode;
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const finished = useRef(false);
  const [running, setRunning] = useKept(open, defaultOpen, (next) => onOpenChange?.(next, finished.current));
  const [at, setAt] = useKept(step, defaultStep, onStepChange);
  const place = Math.max(0, Math.min(at, steps.length - 1));
  const now = steps[place];
  const showing = Boolean(running && now);
  const last = place === steps.length - 1;
  const still = useStill(motion);
  const target = () => {
    const to = now?.target;
    return (typeof to === "string" ? document.querySelector(to) : to?.current) ?? null;
  };
  const end = (done: boolean) => {
    finished.current = done;
    setRunning(false);
    if (done) setAt(0);
  };

  // The shade opens first, so the panel is over it.
  useLayoutEffect(() => {
    const element = shade.current;
    if (!showing || !element) return;
    element.showPopover?.();
    return () => element.hidePopover?.();
  }, [showing]);
  useLayoutEffect(() => {
    if (!showing || !dim) return;
    let frame = 0;
    const cut = () => {
      const scale = shade.current ? zoomOf(shade.current) : 1;
      const on = target()?.getBoundingClientRect();
      const box = on && shrink(on, scale);
      const [wide, high] = [window.innerWidth / scale, window.innerHeight / scale];
      const hole = box ? round(box.left - EDGE, box.top - EDGE, box.right + EDGE, box.bottom + EDGE) : "";
      if (shade.current) shade.current.style.clipPath = `path("M0 0H${wide}V${high}H0Z${hole}")`;
      frame = requestAnimationFrame(cut);
    };
    cut();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showing, dim, place]);
  useFloating(panel, showing, {
    align: "center",
    prefer: now?.side ?? "bottom",
    gap: 14,
    from: () =>
      target()?.getBoundingClientRect() ??
      new DOMRect(window.innerWidth / 2, window.innerHeight / 2 - (panel.current?.offsetHeight ?? 0) / 2 - 14, 0, 0),
    onLost: () => {},
  });

  // The keyboard goes along with every step, and back to where it was at the end.
  useEffect(() => {
    if (!showing) return;
    const from = document.activeElement as HTMLElement | null;
    return () => from?.focus?.({ preventScroll: true });
  }, [showing]);
  useEffect(() => {
    if (!showing) return;
    target()?.scrollIntoView?.({ block: "center", behavior: still ? "instant" : "smooth" });
    panel.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showing, place]);
  useEffect(() => {
    if (!showing) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      end(false);
    };
    document.addEventListener("keydown", key, true);
    return () => document.removeEventListener("keydown", key, true);
  });

  return (
    <>
      {trigger &&
        cloneElement(trigger, {
          onClick(event) {
            trigger.props.onClick?.(event);
            if (event.defaultPrevented) return;
            setAt(0);
            setRunning(true);
          },
        })}
      <div
        data-kazi=""
        ref={shade}
        popover="manual"
        aria-hidden
        className={cn(
          "pointer-events-none fixed inset-0 m-0! hidden size-full border-0 bg-black/45 p-0 open:block dark:bg-black/60",
          !still && "transition-[opacity] duration-250 starting:open:opacity-0",
          !dim && "bg-transparent!",
        )}
      />
      <div
        ref={panel}
        popover="manual"
        role="dialog"
        tabIndex={-1}
        aria-labelledby={`${id}-title`}
        aria-describedby={now?.content ? `${id}-content` : undefined}
        {...dress(
          { accent, theme, motion, corners, className, style },
          popupShape(still),
          "w-80 max-w-[calc(100vw-1rem)] p-4 leading-normal",
        )}
      >
        {now && (
          <>
            {progress?.(place, steps.length)}
            <p id={`${id}-title`} className="font-semibold tracking-[-0.005em]">
              {now.title}
            </p>
            {now.content && (
              <div id={`${id}-content`} className="mt-1 text-pretty text-(--btn-muted)">
                {now.content}
              </div>
            )}
            <div className="mt-4 flex items-center gap-2">
              {!last && (
                <Button size="small" variant="quiet" className="-ms-2" onClick={() => end(false)}>
                  {labels?.skip ?? "Skip"}
                </Button>
              )}
              <span className="flex-1" />
              {place > 0 && (
                <Button size="small" variant="soft" onClick={() => setAt(place - 1)}>
                  {labels?.back ?? "Back"}
                </Button>
              )}
              <Button size="small" onClick={() => (last ? end(true) : setAt(place + 1))}>
                {last ? (labels?.done ?? "Done") : (labels?.next ?? "Next")}
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
