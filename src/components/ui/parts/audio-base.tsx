"use client";

import { useEffect, useMemo, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact, Swap } from "./button-parts";
import { join } from "./field-parts";
import { SeekLine, writeSeconds } from "./media-parts";
import { PauseIcon, PlayIcon } from "./signs";
import { dress, panel } from "./dress";

export type AudioBaseProps = Omit<ComponentProps<"audio">, "title" | "controls"> &
  Look & {
    /** The address of the sound. */
    src?: string;
    /** What it is called. */
    title?: string;
    /** Who it is by, or where it is from. */
    detail?: ReactNode;
    /** A small picture: its address, or an element of your own. */
    image?: ReactNode;
    /** How long it is, in seconds, for a sound that does not say so itself, such as a recording. */
    seconds?: number;
    /** A card, or only the player. */
    variant?: "card" | "plain";
  };

export type Sound = {
  on: boolean;
  at: number;
  all: number;
  speed: number;
  seek: (to: number) => void;
  pace: (speed: number) => void;
};

function jump(element: HTMLAudioElement | null, to: number) {
  if (element) element.currentTime = to;
}
function hurry(element: HTMLAudioElement | null, speed: number) {
  if (element) element.playbackRate = speed;
}

export function AudioBase({
  title = "Sound",
  detail,
  image,
  variant = "card",
  preload = "metadata",
  seconds = 0,
  children,
  ref,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  along,
  tools,
  under,
  keys: more,
  ...props
}: AudioBaseProps & {
  /** On the line it plays along. */
  along?: (sound: Sound) => ReactNode;
  /** After the times. */
  tools?: (sound: Sound) => ReactNode;
  /** Under everything. */
  under?: (sound: Sound) => ReactNode;
  keys?: (sound: Sound) => Record<string, () => void>;
}) {
  const [player, setPlayer] = useState<HTMLAudioElement | null>(null);
  const [now, setNow] = useState({ on: false, at: 0, all: 0, speed: 1 });
  const both = useMemo(() => join(setPlayer, ref), [ref]);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    const element = player;
    if (!element) return;
    const read = () =>
      setNow({
        on: !element.paused && !element.ended,
        at: element.currentTime,
        all: Number.isFinite(element.duration) ? element.duration : seconds,
        speed: element.playbackRate,
      });
    const fail = () => setBroken(true);
    const names = ["play", "pause", "ended", "timeupdate", "durationchange", "loadedmetadata", "ratechange", "seeked"];
    for (const name of names) element.addEventListener(name, read);
    element.addEventListener("error", fail);
    read();
    if (element.error) fail();
    return () => {
      for (const name of names) element.removeEventListener(name, read);
      element.removeEventListener("error", fail);
    };
  }, [player, seconds]);
  const toggle = () => {
    if (player?.paused) player.play()?.catch(() => {});
    else player?.pause();
  };
  const sound: Sound = {
    ...now,
    seek: (to) => jump(player, Math.max(0, Math.min(now.all, to))),
    pace: (speed) => hurry(player, speed),
  };
  function keys(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const act = { ...more?.(sound), ...(event.target instanceof HTMLButtonElement ? {} : { " ": toggle }) }[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  }
  return (
    <div
      role="group"
      aria-label={title}
      onKeyDown={keys}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "@container w-full min-w-0 text-start text-sm",
        variant === "card" && cn(panel, "p-3"),
      )}
    >
      <audio {...props} ref={both} preload={preload}>
        {children}
      </audio>
      <div className="flex items-center gap-3">
        {image && (
          <span className="relative size-12 shrink-0 overflow-clip rounded-[min(0.5rem,var(--btn-corner))] bg-(--btn-soft) [&>*]:block [&>*]:size-full [&>*]:object-cover">
            {typeof image === "string" ? <img src={image} alt="" /> : image}
          </span>
        )}
        <Button
          {...{ accent, theme, motion, corners }}
          icon={
            <Swap
              on={now.on}
              still={motion === "none"}
              off={<PlayIcon variant="solid" />}
              over={<PauseIcon variant="solid" />}
            />
          }
          aria-label={now.on ? `Pause ${title}` : `Play ${title}`}
          disabled={broken}
          onClick={toggle}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-3">
            <p className="min-w-0 flex-1 truncate">
              <span className="font-medium">{title}</span>
              {detail && <span className="ms-2 text-(--btn-muted)">{detail}</span>}
            </p>
            <span aria-hidden className={cn("shrink-0 text-(--btn-muted)", fact)}>
              {writeSeconds(now.at)} / {writeSeconds(now.all)}
            </span>
            {tools?.(sound)}
          </div>
          {broken ? (
            <p role="alert" className="text-[0.8125rem] text-(--btn-red)">
              This sound did not load.
            </p>
          ) : (
            <SeekLine
              plain
              className="mt-1"
              label="Where it is"
              value={now.at}
              max={now.all}
              text={`${writeSeconds(now.at)} of ${writeSeconds(now.all)}`}
              disabled={!now.all}
              onChange={sound.seek}
            >
              {along?.(sound)}
            </SeekLine>
          )}
        </div>
      </div>
      {under?.(sound)}
    </div>
  );
}
