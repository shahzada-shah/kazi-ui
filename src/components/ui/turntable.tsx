"use client";

import { useRef, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/format";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { Button } from "./button";
import { fact, Swap, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { PauseIcon, PlayIcon } from "./parts/signs";

export type TurntableProps = Omit<ComponentProps<"div">, "children" | "title"> &
  Look & {
    /** What plays. */
    title?: string;
    /** Who made it. */
    artist?: ReactNode;
    /** The picture in the middle of the record. */
    image?: string;
    /** Whether it plays. */
    playing?: boolean;
    /** Runs when someone presses play or pause. */
    onPlayingChange?: (playing: boolean) => void;
    /** How far it is, in seconds. */
    time?: number;
    /** How long it is, in seconds. */
    duration?: number;
    /** Runs when someone moves the arm, with the seconds it comes down at. */
    onSeek?: (time: number) => void;
    /** How fast it turns: 33 or 45 times a minute. */
    speed?: 33 | 45;
    /** How large the record is, in pixels. */
    size?: number;
    /** What the parts are called, for screen readers. */
    labels?: { play?: string; pause?: string; arm?: string };
  };

/** The arm rests beside the record, and goes from its edge to the label. */
const REST = 0;
const EDGE = 15;
const INNER = 37;
/** Where the arm turns, in the box of 120 by 100 it is drawn in. */
const PIVOT = [108, 12] as const;

export function Turntable({
  title = "Nothing plays",
  artist,
  image,
  playing = false,
  onPlayingChange,
  time = 0,
  duration = 0,
  onSeek,
  speed = 33,
  size = 220,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TurntableProps) {
  const still = useStill(motion);
  const deck = useRef<HTMLDivElement>(null);
  const part = duration > 0 ? Math.min(1, Math.max(0, time / duration)) : 0;
  const angle = playing || time > 0 ? EDGE + part * (INNER - EDGE) : REST;
  const seek = (to: number) => onSeek?.(Math.min(duration, Math.max(0, Math.round(to))));
  function hold(event: PointerEvent<HTMLElement>) {
    const box = deck.current?.getBoundingClientRect();
    if (!onSeek || !box || duration <= 0) return;
    const [x, y] = [box.left + (PIVOT[0] / 120) * box.width, box.top + (PIVOT[1] / 100) * box.height];
    const at = (now: { clientX: number; clientY: number }) =>
      (Math.atan2(x - now.clientX, now.clientY - y) * 180) / Math.PI;
    // From where the hand took hold of it, so it does not jump.
    const off = at(event) - angle;
    pull(event, {
      move: (_, __, now) => seek(((at(now) - off - EDGE) / (INNER - EDGE)) * duration),
    });
  }
  function keys(event: KeyboardEvent<HTMLElement>) {
    const next = {
      ArrowRight: time + 5,
      ArrowUp: time + 5,
      ArrowLeft: time - 5,
      ArrowDown: time - 5,
      PageUp: time + 30,
      PageDown: time - 30,
      Home: 0,
      End: duration,
    }[event.key];
    if (next === undefined || !onSeek) return;
    event.preventDefault();
    seek(next);
  }
  return (
    <div
      role="group"
      aria-label={title}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-grid max-w-full gap-4 text-start text-sm",
      )}
      style={{ ...dress({ accent, theme }).style, width: size * 1.2, ...style }}
    >
      <div ref={deck} dir="ltr" className="relative aspect-[6/5] w-full">
        <div
          aria-hidden
          className="absolute start-0 top-0 aspect-square h-full rounded-full border border-(--btn-line) bg-[light-dark(#1b1b1d,#09090a)]"
        >
          <div
            className="absolute inset-0 animate-spin rounded-full motion-reduce:animate-none"
            style={{
              animationDuration: `${60 / (speed === 33 ? 100 / 3 : 45)}s`,
              // Paused, it stays as it is turned.
              animationPlayState: playing && !still ? "running" : "paused",
            }}
          >
            <svg viewBox="0 0 100 100" fill="none" className="absolute inset-0 size-full stroke-white/10">
              {[46.5, 43, 39.5, 36, 32.5, 29, 25.5, 22].map((radius) => (
                <circle key={radius} cx="50" cy="50" r={radius} strokeWidth="0.35" />
              ))}
              {/* The light on it, so one can see it turn. */}
              <path
                d="M50 3.5A46.5 46.5 0 0 1 76 11.5L62 33A21 21 0 0 0 50 29ZM50 96.5A46.5 46.5 0 0 1 24 88.5L38 67A21 21 0 0 0 50 71Z"
                className="fill-white/6 stroke-none"
              />
            </svg>
            <span className="absolute inset-[33%] overflow-hidden rounded-full bg-[#d6d6d9]">
              {image && <img src={image} alt="" className="size-full object-cover" />}
            </span>
          </div>
          <span className="absolute inset-[48.5%] rounded-full bg-[light-dark(#fff,#d6d6d9)] outline-1 outline-black/40" />
        </div>
        <div
          role="slider"
          tabIndex={onSeek ? 0 : -1}
          aria-label={labels?.arm ?? "Position"}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
          aria-disabled={onSeek ? undefined : true}
          onPointerDown={hold}
          onKeyDown={keys}
          className={cn(
            "group/arm absolute touch-none outline-none",
            onSeek && "cursor-grab active:cursor-grabbing",
            // Slow, as a real one.
            !still && "transition-[rotate] duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] active:duration-0",
          )}
          style={{
            left: `${((PIVOT[0] - 7) / 120) * 100}%`,
            top: `${((PIVOT[1] - 7) / 100) * 100}%`,
            width: `${(14 / 120) * 100}%`,
            height: "76%",
            transformOrigin: `50% ${(7 / 76) * 100}%`,
            rotate: `${angle}deg`,
          }}
        >
          <svg aria-hidden viewBox="0 0 14 76" fill="none" className="size-full overflow-visible">
            <circle cx="7" cy="7" r="6" className="fill-(--btn-float) stroke-(--btn-muted)" strokeWidth="0.7" />
            <path d="M7 7V64" className="stroke-(--btn-panel)" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M7 7V64" className="stroke-(--btn-muted)" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="7" cy="7" r="2" className="fill-(--btn-live)" />
            <rect
              x="4.5"
              y="62"
              width="5"
              height="11"
              rx="1"
              className="fill-(--btn-live) stroke-(--btn-panel) group-focus-visible/arm:stroke-(--btn-muted)"
              strokeWidth="0.8"
            />
          </svg>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {onPlayingChange && (
          <Button
            accent={accent}
            theme={theme}
            motion={motion}
            corners={corners}
            icon={<Swap on={playing} still={still} off={<PlayIcon />} over={<PauseIcon />} />}
            aria-label={playing ? (labels?.pause ?? "Pause") : (labels?.play ?? "Play")}
            onClick={() => onPlayingChange(!playing)}
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{title}</p>
          {artist && <p className="truncate text-[0.8125rem] text-(--btn-muted)">{artist}</p>}
        </div>
        {duration > 0 && (
          <span aria-hidden className={cn("text-(--btn-muted)", fact)}>
            {formatClock(time)}
          </span>
        )}
      </div>
    </div>
  );
}
