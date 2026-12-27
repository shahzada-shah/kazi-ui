"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact, Spinner, Swap, useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { writeSeconds } from "./media-parts";
import { MicIcon, PauseIcon, PlayIcon, StopIcon, TrashIcon, WarningIcon } from "./signs";

export type VoiceRecording = { blob: Blob; /** How long it is, in seconds. */ seconds: number };
export type VoiceState = "ready" | "asking" | "recording" | "paused" | "done" | "denied" | "missing" | "failed";

export type VoiceBaseProps = Omit<ComponentProps<"div">, "children" | "onError"> &
  Look & {
    /** Runs with the sound once someone stops. Your app decides where it goes. */
    onRecorded?: (recording: VoiceRecording) => void;
    /** Runs when someone throws it away. */
    onDiscard?: () => void;
    /** Runs each time it changes, such as from ready to recording. */
    onStateChange?: (state: VoiceState) => void;
    /** Stops by itself after this many seconds. */
    maxSeconds?: number;
    /** What is recorded, for screen readers. */
    label?: string;
    /** A panel with a line around it, or only the row. */
    variant?: "card" | "plain";
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
    /** The words it uses. */
    labels?: Partial<typeof words>;
  };

const words = {
  start: "Record",
  stop: "Stop",
  pause: "Pause",
  resume: "Go on",
  discard: "Throw it away",
  again: "Record again",
  ready: "Ready to record",
  asking: "Waiting for the microphone",
  recording: "Recording",
  paused: "Paused",
  done: "Recorded",
  denied: "The microphone is blocked. Allow it in your browser, then try again.",
  missing: "This browser cannot record sound.",
  failed: "The recording stopped. Try again.",
  quiet: "Too quiet",
  good: "Good level",
  loud: "Very loud",
};
const BARS = 48;
const SILENT: readonly number[] = Array.from({ length: BARS }, () => 0);

export type VoiceTools = { state: VoiceState; recording: VoiceRecording | null; discard: () => void; looks: Look };

export function VoiceBase({
  onRecorded,
  onDiscard,
  onStateChange,
  maxSeconds,
  label = "Voice recorder",
  variant = "card",
  disabled = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onListen,
  under,
  ...props
}: VoiceBaseProps & {
  /** Hears the microphone while it records. Gives back what ends that. */
  onListen?: (stream: MediaStream) => (() => void) | void;
  /** Stands under the row. */
  under?: (tools: VoiceTools) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [state, setState] = useState<VoiceState>("ready");
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<readonly number[]>(SILENT);
  const [recording, setRecording] = useState<VoiceRecording | null>(null);
  const parts = useRef<{
    recorder: MediaRecorder;
    stream: MediaStream;
    sound?: AudioContext;
    analyser?: AnalyserNode;
    quit?: (() => void) | void;
    thrown?: boolean;
  } | null>(null);
  const time = useRef(0);
  const latest = useRef({ onStateChange, onRecorded });
  const alive = useRef(false);
  useEffect(() => void (latest.current = { onStateChange, onRecorded }));

  const to = (next: VoiceState) => {
    setState(next);
    latest.current.onStateChange?.(next);
  };
  /** Lets go of the microphone, so its light goes out. */
  const release = () => {
    const now = parts.current;
    parts.current = null;
    now?.quit?.();
    now?.stream.getTracks().forEach((track) => track.stop());
    void now?.sound?.close().catch(() => {});
  };
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (parts.current) parts.current.thrown = true;
      if (parts.current?.recorder.state !== "inactive") parts.current?.recorder.stop();
      release();
    };
  }, []);

  async function start() {
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) return to("missing");
    to("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (problem) {
      const name = problem instanceof Error ? problem.name : "";
      return (
        alive.current &&
        to(
          name === "NotAllowedError" || name === "SecurityError"
            ? "denied"
            : name === "NotFoundError"
              ? "missing"
              : "failed",
        )
      );
    }
    // Gone before the answer came.
    if (!alive.current) return stream.getTracks().forEach((track) => track.stop());
    const recorder = new MediaRecorder(stream);
    const pieces: Blob[] = [];
    const mine: NonNullable<typeof parts.current> = { recorder, stream };
    parts.current = mine;
    try {
      mine.sound = new AudioContext();
      mine.analyser = mine.sound.createAnalyser();
      mine.analyser.fftSize = 512;
      mine.sound.createMediaStreamSource(stream).connect(mine.analyser);
    } catch {
      // It records just as well without the bars.
    }
    recorder.ondataavailable = ({ data }) => data.size > 0 && pieces.push(data);
    recorder.onerror = () => {
      mine.thrown = true;
      release();
      to("failed");
    };
    recorder.onstop = () => {
      release();
      if (mine.thrown || !alive.current) return;
      const made = { blob: new Blob(pieces, { type: recorder.mimeType || "audio/webm" }), seconds: time.current };
      setRecording(made);
      to("done");
      latest.current.onRecorded?.(made);
    };
    time.current = 0;
    setSeconds(0);
    setLevels(SILENT);
    setRecording(null);
    recorder.start(500);
    mine.quit = onListen?.(stream);
    to("recording");
  }

  // Counts and listens for as long as it runs.
  useEffect(() => {
    if (state !== "recording") return;
    const from = performance.now() - time.current * 1000;
    const wave = new Uint8Array(512);
    const timer = setInterval(() => {
      time.current = (performance.now() - from) / 1000;
      setSeconds(time.current);
      const analyser = parts.current?.analyser;
      if (analyser) {
        analyser.getByteTimeDomainData(wave);
        const loud = Math.sqrt(wave.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / wave.length);
        setLevels((last) => [...last.slice(1), Math.min(1, loud * 3.2)]);
      }
      if (maxSeconds !== undefined && time.current >= maxSeconds) {
        time.current = maxSeconds;
        parts.current?.recorder.stop();
      }
    }, 80);
    return () => clearInterval(timer);
  }, [state, maxSeconds]);

  const pause = () => {
    if (state === "recording") parts.current?.recorder.pause();
    else parts.current?.recorder.resume();
    to(state === "recording" ? "paused" : "recording");
  };
  const discard = () => {
    if (parts.current) {
      parts.current.thrown = true;
      parts.current.recorder.stop();
      release();
    }
    time.current = 0;
    setSeconds(0);
    setLevels(SILENT);
    setRecording(null);
    to("ready");
    onDiscard?.();
  };
  const runs = state === "recording" || state === "paused";
  const wrong = state === "denied" || state === "missing" || state === "failed";
  const recent = levels.slice(-12);
  const level = Math.max(...recent);
  const heard = level < 0.06 ? say.quiet : level > 0.9 ? say.loud : say.good;
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        variant === "card" && cn(panel, "p-3"),
        "grid w-full min-w-0 gap-3 text-start text-sm",
      )}
    >
      <div className="flex min-h-10 items-center gap-3">
        {!runs && state !== "done" && (
          <Button
            {...looks}
            variant="solid"
            icon={state === "asking" ? <Spinner /> : <MicIcon />}
            aria-label={say.start}
            disabled={disabled || state === "asking"}
            onClick={start}
          />
        )}
        {runs && (
          <Button
            {...looks}
            variant="solid"
            icon={<StopIcon />}
            aria-label={say.stop}
            onClick={() => parts.current?.recorder.stop()}
          />
        )}
        {state === "done" && (
          <Button
            {...looks}
            variant="soft"
            icon={<MicIcon />}
            aria-label={say.again}
            disabled={disabled}
            onClick={start}
          />
        )}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {runs ? (
            still ? (
              <span className="min-w-0 flex-1 truncate text-(--btn-muted)">
                {state === "paused" ? say.paused : heard}
              </span>
            ) : (
              <span
                aria-hidden
                className={cn(
                  "flex h-8 min-w-0 flex-1 items-center justify-end gap-[2px] overflow-hidden transition-opacity duration-200",
                  state === "paused" && "opacity-40",
                )}
              >
                {levels.map((height, index) => (
                  <span
                    key={index}
                    className="w-[2px] shrink-0 rounded-full bg-(--btn-tone) transition-[height] duration-100"
                    style={{ height: `${Math.max(8, height * 100)}%` }}
                  />
                ))}
              </span>
            )
          ) : (
            <span
              className={cn(
                "flex min-w-0 flex-1 items-start gap-2 text-pretty",
                wrong ? "text-(--btn-red)" : "text-(--btn-muted)",
              )}
            >
              {wrong && <WarningIcon size="1rem" className="mt-0.5 shrink-0" />}
              {say[state as Exclude<VoiceState, "recording" | "paused">]}
            </span>
          )}
          {!wrong && state !== "ready" && state !== "asking" && (
            <span className={cn("shrink-0 text-[0.8125rem]", fact)}>
              {writeSeconds(seconds)}
              {maxSeconds !== undefined && runs && (
                <span className="text-(--btn-muted)"> / {writeSeconds(maxSeconds)}</span>
              )}
            </span>
          )}
        </div>
        {runs && (
          <Button
            {...looks}
            variant="quiet"
            icon={<Swap on={state === "paused"} still={still} off={<PauseIcon />} over={<PlayIcon />} />}
            aria-label={state === "paused" ? say.resume : say.pause}
            onClick={pause}
          />
        )}
        {(runs || state === "done") && (
          <Button
            {...looks}
            variant="quiet"
            icon={<TrashIcon />}
            aria-label={say.discard}
            disabled={disabled}
            onClick={discard}
          />
        )}
      </div>
      <span role="status" className="sr-only">
        {state === "ready" ? "" : say[state]}
        {state === "done" && `, ${writeSeconds(seconds)}`}
      </span>
      {under && <Under draw={under} state={state} recording={recording} discard={discard} looks={looks} />}
    </div>
  );
}

/** A part of its own, so what it is given is only used once someone presses. */
const Under = ({ draw, ...tools }: VoiceTools & { draw: (tools: VoiceTools) => ReactNode }) => draw(tools);
