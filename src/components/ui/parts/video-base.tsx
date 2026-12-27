"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import type { Look } from "@/lib/look";
import { fact, Swap } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { join } from "./field-parts";
import { filmTool, SeekLine, writeSeconds as write } from "./media-parts";
import { CollapseIcon, ExpandIcon, PauseIcon, PlayIcon, TextIcon, VolumeIcon, VolumeOffIcon } from "./signs";
import { dress } from "./dress";

export type VideoBaseProps = Omit<ComponentProps<"video">, "width" | "height"> &
  Look & {
    /** The address of the film. */
    src?: string;
    /** What it shows, for screen readers. */
    label?: string;
    /** A line under it. */
    caption?: ReactNode;
    /** Its shape, such as `16 / 9`. */
    ratio?: string;
    /** 320 or 560 pixels wide, or as wide as there is room. */
    size?: ButtonSize;
    /** Shows the bar to play it with. Without it, play it yourself. */
    controls?: boolean;
    /** `source` and `track` elements, such as subtitles. */
    children?: ReactNode;
  };

/** What can be read and done from outside. */
export type Film = {
  on: boolean;
  at: number;
  all: number;
  volume: number;
  muted: boolean;
  speed: number;
  play: () => void;
  seek: (to: number) => void;
  loud: (to: number) => void;
  pace: (speed: number) => void;
  float: () => void;
};

const FilmContext = createContext<Film | null>(null);
/** For what is put on the bar. */
export const useFilm = () => useContext(FilmContext)!;

/** A film with a bar of its own. */
export function VideoBase({
  caption,
  ratio = "16 / 9",
  size = "large",
  controls = true,
  playsInline = true,
  preload = "metadata",
  label,
  children,
  ref,
  over,
  beside,
  tools,
  along,
  keys: more,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: VideoBaseProps & {
  /** Over the picture. */
  over?: ReactNode;
  /** After the sound button. */
  beside?: ReactNode;
  /** Before the subtitles button. */
  tools?: ReactNode;
  /** On the line it plays along. */
  along?: ReactNode;
  /** What more keys do. */
  keys?: (film: Film, wide: () => void, subtitles: () => void) => Record<string, () => void>;
}) {
  const film = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState({
    on: false,
    at: 0,
    all: 0,
    loaded: 0,
    volume: 1,
    muted: Boolean(props.muted),
    speed: 1,
  });
  const [words, setWords] = useState<boolean | null>(null);
  const [full, setFull] = useState(false);
  const [seen, setSeen] = useState(true);
  const [broken, setBroken] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const element = film.current;
    if (!element) return;
    const read = () =>
      setNow({
        on: !element.paused && !element.ended,
        at: element.currentTime,
        all: element.duration || 0,
        loaded: element.buffered?.length ? element.buffered.end(element.buffered.length - 1) : 0,
        volume: element.volume,
        muted: element.muted,
        speed: element.playbackRate,
      });
    const tracks = () =>
      setWords(element.textTracks?.length ? [...element.textTracks].some(({ mode }) => mode === "showing") : null);
    const failed = () => setBroken(true);
    const screen = () => setFull(document.fullscreenElement === box.current);
    const events = [
      "play",
      "pause",
      "ended",
      "timeupdate",
      "durationchange",
      "loadedmetadata",
      "progress",
      "volumechange",
      "ratechange",
      "seeked",
    ];
    for (const name of events) element.addEventListener(name, read);
    element.addEventListener("error", failed);
    element.textTracks?.addEventListener?.("change", tracks);
    document.addEventListener("fullscreenchange", screen);
    read();
    tracks();
    if (element.error) failed();
    return () => {
      for (const name of events) element.removeEventListener(name, read);
      element.removeEventListener("error", failed);
      element.textTracks?.removeEventListener?.("change", tracks);
      document.removeEventListener("fullscreenchange", screen);
      clearTimeout(rest.current);
    };
  }, []);

  /** The bar goes away while it plays and nobody moves. */
  const wake = () => {
    setSeen(true);
    clearTimeout(rest.current);
    rest.current = setTimeout(() => setSeen(false), 2600);
  };
  const play = () => {
    const element = film.current;
    if (!element) return;
    if (element.paused) element.play()?.catch(() => {});
    else element.pause();
  };
  const seek = (to: number) => film.current && (film.current.currentTime = Math.max(0, Math.min(now.all, to)));
  const loud = (to: number) => {
    if (!film.current) return;
    film.current.volume = Math.max(0, Math.min(1, to));
    film.current.muted = to <= 0;
  };
  const wide = () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    const element = film.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (box.current?.requestFullscreen) box.current.requestFullscreen().catch(() => {});
    else element?.webkitEnterFullscreen?.();
  };
  const subtitles = () => {
    const all = [...(film.current?.textTracks ?? [])];
    const on = !words;
    all.forEach((track, index) => (track.mode = on && index === 0 ? "showing" : "disabled"));
    setWords(on);
  };
  const it: Film = {
    ...now,
    play,
    seek: (to) => void seek(to),
    loud,
    pace: (speed) => void (film.current && (film.current.playbackRate = speed)),
    float: () => void film.current?.requestPictureInPicture?.().catch(() => {}),
  };
  function keys(event: KeyboardEvent) {
    wake();
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const field = event.target instanceof HTMLInputElement;
    const act = {
      ...more?.(it, wide, subtitles),
      ...(field
        ? {}
        : {
            ArrowLeft: () => seek(now.at - 5),
            ArrowRight: () => seek(now.at + 5),
            ...(event.target instanceof HTMLButtonElement ? {} : { " ": play }),
          }),
    }[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  }

  const shown = seen || !now.on;
  return (
    <figure
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start",
        { small: "max-w-80", medium: "max-w-[35rem]", large: "" }[size],
      )}
    >
      <div
        ref={box}
        role="group"
        aria-label={label ?? "Video"}
        style={{ aspectRatio: full ? undefined : ratio }}
        data-shown={shown || undefined}
        onPointerMove={wake}
        onPointerDown={wake}
        onFocus={wake}
        onPointerLeave={() => now.on && setSeen(false)}
        onKeyDown={keys}
        className={cn(
          "@container relative overflow-clip has-[video:focus-visible]:outline-1 rounded-[min(1rem,var(--btn-corner))] bg-black",
          full && "grid content-center rounded-none",
          !shown && "cursor-none",
        )}
      >
        <video
          aria-label={label}
          {...props}
          ref={join(film, ref)}
          playsInline={playsInline}
          preload={preload}
          onClick={(event) => {
            props.onClick?.(event);
            if (controls) play();
          }}
          className="block size-full object-contain"
        >
          {children}
        </video>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--btn-line)"
        />
        <FilmContext.Provider value={it}>
          {broken && (
            <p role="alert" className="absolute inset-0 grid place-content-center text-sm text-white">
              This video did not load.
            </p>
          )}
          {!broken && over}
          {controls && (
            <div
              data-bar=""
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 *:pointer-events-auto bg-linear-to-t from-black/75 to-transparent px-2.5 pt-10 pb-2 text-white transition-opacity duration-200 motion-reduce:transition-none",
                !shown && "opacity-0 focus-within:opacity-100",
                broken && "hidden",
              )}
            >
              <SeekLine
                label="Where it plays"
                value={now.at}
                max={now.all || 1}
                loaded={now.all ? now.loaded / now.all : 0}
                text={`${write(now.at)} of ${write(now.all)}`}
                onChange={seek}
              >
                {along}
              </SeekLine>
              <div className="mt-0.5 flex items-center gap-0.5">
                <Button
                  size="small"
                  variant="quiet"
                  className={filmTool}
                  icon={
                    <Swap
                      on={now.on}
                      still={motion === "none"}
                      off={<PlayIcon variant="solid" />}
                      over={<PauseIcon variant="solid" />}
                    />
                  }
                  aria-label={now.on ? "Pause" : "Play"}
                  onClick={play}
                />
                <Button
                  size="small"
                  variant="quiet"
                  className={filmTool}
                  icon={
                    <Swap
                      on={now.muted || !now.volume}
                      still={motion === "none"}
                      off={<VolumeIcon />}
                      over={<VolumeOffIcon />}
                    />
                  }
                  aria-label={now.muted ? "Sound on" : "Sound off"}
                  onClick={() => loud(now.muted ? now.volume || 1 : 0)}
                />
                {beside}
                <span className={cn("ms-2 text-white/80", fact, "text-[0.75rem]")}>
                  {write(now.at)} / {write(now.all)}
                </span>
                <span className="ms-auto flex gap-0.5">
                  {tools}
                  {words !== null && (
                    <Button
                      size="small"
                      variant="quiet"
                      className={cn(filmTool, words && "bg-white/15 text-white")}
                      icon={<TextIcon />}
                      aria-label="Subtitles"
                      aria-pressed={words}
                      onClick={subtitles}
                    />
                  )}
                  <Button
                    size="small"
                    variant="quiet"
                    className={filmTool}
                    icon={full ? <CollapseIcon /> : <ExpandIcon />}
                    aria-label={full ? "Leave full screen" : "Full screen"}
                    onClick={wide}
                  />
                </span>
              </div>
            </div>
          )}
        </FilmContext.Provider>
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
