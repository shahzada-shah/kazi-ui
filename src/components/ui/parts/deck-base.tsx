"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { Button } from "../button";
import { fact, lineInside, useStill } from "./button-parts";
import { CheckIcon, CloseIcon } from "./signs";
import { dress, panel } from "./dress";

export type SwipeCard = {
  id: string;
  /** What it is, for screen readers. */
  label: string;
  content?: ReactNode;
};
export type SwipeAnswer = "accept" | "skip";

export type DeckBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The cards, the first on top. */
    cards?: readonly SwipeCard[];
    /** Runs with each card and what was decided. */
    onAnswer?: (card: SwipeCard, answer: SwipeAnswer) => void;
    /** What it is, for screen readers. */
    label?: string;
    /** What the two buttons say. */
    acceptLabel?: string;
    /** What the button that goes left says. */
    skipLabel?: string;
    /** Shown once every card is gone. */
    empty?: ReactNode;
    /** The shape of a card, such as `4 / 5`. */
    ratio?: string;
  };

const NONE: readonly SwipeCard[] = [];
const FAR = 90;

export function DeckBase({
  cards = NONE,
  onAnswer,
  label = "Cards",
  acceptLabel = "Keep",
  skipLabel = "Skip",
  empty = "That was the last one.",
  ratio = "4 / 5",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  ...props
}: DeckBaseProps & {
  /** Stands beside the count. It hears how many are gone, and can put the last one back. */
  tools?: (gone: number, back: () => void) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [at, setAt] = useState(0);
  const [by, setBy] = useState<number | null>(null);
  const [leaves, setLeaves] = useState<SwipeAnswer | null>(null);
  const [comes, setComes] = useState<SwipeAnswer | null>(null);
  const [said, setSaid] = useState("");
  const [answers, setAnswers] = useState<readonly SwipeAnswer[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const card = cards[at];

  function answer(to: SwipeAnswer) {
    if (!card || leaves) return;
    const next = cards[at + 1];
    setAnswers([...answers.slice(0, at), to]);
    setSaid(
      `${card.label}: ${to === "accept" ? acceptLabel : skipLabel}. ${next ? next.label : typeof empty === "string" ? empty : ""}`,
    );
    onAnswer?.(card, to);
    const done = () => {
      setLeaves(null);
      setBy(null);
      setAt(at + 1);
    };
    setComes(null);
    if (still) return done();
    setLeaves(to);
    setBy(null);
    timer.current = setTimeout(done, 200);
  }
  function back() {
    if (at === 0 || leaves) return;
    setComes(answers[at - 1] ?? "skip");
    setAt(at - 1);
    setSaid(`${cards[at - 1].label} is back`);
  }
  function swipe(event: PointerEvent<HTMLElement>) {
    if (leaves || (event.target as HTMLElement).closest("a, button, input")) return;
    pull(event, {
      move: (x) => setBy(x),
      end(x, _y, done) {
        if (done && Math.abs(x) > FAR) answer(x > 0 ? "accept" : "skip");
        else setBy(null);
      },
    });
  }
  const side = { accept: 1, skip: -1 };
  const x = leaves ? `${side[leaves] * 115}%` : `${by ?? 0}px`;
  const leaning = leaves ?? (by !== null && Math.abs(by) > 24 ? (by > 0 ? "accept" : "skip") : null);
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        props.onKeyDown?.(event);
        if (event.defaultPrevented || !/^Arrow(Left|Right)$/.test(event.key)) return;
        event.preventDefault();
        answer(event.key === "ArrowRight" ? "accept" : "skip");
      }}
      {...dress({ ...looks, className, style }, "w-full max-w-72 min-w-0 text-start text-sm")}
    >
      <div className="relative mb-4" style={{ aspectRatio: ratio }}>
        {!card && (
          <div className="absolute inset-0 grid place-items-center rounded-[min(1rem,var(--btn-corner))] border border-dashed border-(--btn-line) px-6 text-center text-(--btn-muted)">
            {empty}
          </div>
        )}
        {cards.slice(at, at + 3).map((each, index) => {
          const top = index === 0;
          const depth = Math.max(0, leaves ? index - 1 : index);
          return (
            <div
              key={each.id}
              role="group"
              aria-label={top ? each.label : undefined}
              aria-hidden={!top || undefined}
              inert={!top}
              tabIndex={top ? 0 : undefined}
              onPointerDown={top ? swipe : undefined}
              className={cn(
                panel,
                "absolute inset-0 origin-bottom overflow-clip",
                top && "cursor-grab touch-pan-y select-none active:cursor-grabbing",
                top &&
                  comes &&
                  !still &&
                  (comes === "accept" ? "starting:translate-x-full" : "starting:-translate-x-full"),
                lineInside,
              )}
              style={{
                zIndex: 3 - index,
                translate: top ? `${x} 0` : `0 ${depth * 8}px`,
                scale: top ? undefined : String(1 - depth * 0.04),
                opacity: top && leaves ? 0 : 1,
                transition:
                  still || (top && by !== null)
                    ? "none"
                    : "translate 200ms cubic-bezier(0.22, 1, 0.36, 1), scale 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms",
              }}
            >
              {each.content ?? (
                <p className="grid size-full place-items-center p-6 text-center text-base font-medium text-pretty">
                  {each.label}
                </p>
              )}
              {top && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-3 rounded-(--btn-corner) border border-(--btn-line) bg-(--btn-panel) px-2.5 py-1 text-[0.8125rem] font-medium transition-opacity duration-150",
                    leaning === "skip" ? "end-3" : "start-3",
                    !leaning && "opacity-0",
                  )}
                >
                  {leaning === "skip" ? skipLabel : acceptLabel}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 pt-1">
        <Button {...looks} variant="soft" icon={<CloseIcon />} disabled={!card} onClick={() => answer("skip")}>
          {skipLabel}
        </Button>
        <Button {...looks} icon={<CheckIcon />} disabled={!card} onClick={() => answer("accept")}>
          {acceptLabel}
        </Button>
        <span className={cn("ms-auto text-(--btn-muted)", fact)}>
          {Math.min(at + 1, cards.length)} / {cards.length}
        </span>
        {tools?.(at, back)}
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
