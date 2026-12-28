"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { pull } from "@/lib/pull";
import { Button } from "../button";
import { Input } from "../input";
import { edged } from "./button-parts";
import { Framed, type FramedProps } from "./framed";
import { UndoIcon } from "./signs";

/** Drawn as an SVG path in a box of 400 by 160, or typed as a name. */
export type SignatureValue = { path: string } | { name: string };

export type SignatureBaseProps = FramedProps & {
  /** Runs after each line, and on every letter of a name. Null when it is empty. */
  onValueChange?: (value: SignatureValue | null) => void;
  /** Lets people type their name instead. */
  typing?: boolean;
  /** Lets the browser fill in what people saved. */
  autofill?: boolean;
  /** What the buttons and the field say. */
  labels?: { clear?: string; undo?: string; type?: string; draw?: string; name?: string };
  /** The name of the value in a form. */
  name?: string;
};

export const SIGN = { width: 400, height: 160 };
type Point = readonly [number, number];
const at = (value: number) => Math.round(value * 10) / 10;

/** A smooth line through the points. */
const trace = (points: readonly Point[]) =>
  points.length < 2
    ? `M${points[0]?.map(at).join(" ")}h.1`
    : points.slice(1).reduce(
        (path, [x, y], index) => {
          const [px, py] = points[index];
          return `${path}Q${at(px)} ${at(py)} ${at((px + x) / 2)} ${at((py + y) / 2)}`;
        },
        `M${points[0].map(at).join(" ")}`,
      );

/** A place to sign, by hand or by typing. */
export function SignatureBase({
  onValueChange,
  typing = true,
  autofill,
  labels,
  name,
  label = "Signature",
  hint,
  disabled,
  stroke = 2.5,
  tools,
  ...given
}: SignatureBaseProps & {
  /** How thick the line is. */
  stroke?: number;
  /** Shown beside the buttons. */
  tools?: (value: SignatureValue | null) => ReactNode;
}) {
  const id = useId();
  const [lines, setLines] = useState<string[]>([]);
  const [live, setLive] = useState<Point[]>([]);
  const [typed, setTyped] = useState("");
  const [byHand, setByHand] = useState(true);
  const box = useRef<SVGSVGElement>(null);
  const value: SignatureValue | null = byHand
    ? lines.length
      ? { path: lines.join("") }
      : null
    : typed.trim()
      ? { name: typed.trim() }
      : null;
  const draw = (next: string[]) => {
    setLines(next);
    onValueChange?.(next.length ? { path: next.join("") } : null);
  };
  const empty = byHand ? lines.length === 0 : typed === "";
  return (
    <Framed id={id} group given={{ ...given, label, disabled, hint }}>
      {byHand ? (
        <div
          role="img"
          aria-label={lines.length ? `${label}, drawn` : `${label}, empty`}
          onPointerDown={(event) => {
            const rect = box.current?.getBoundingClientRect();
            if (disabled || !rect) return;
            const place = (x: number, y: number): Point => [
              ((x - rect.left) / (rect.width || 1)) * SIGN.width,
              ((y - rect.top) / (rect.height || 1)) * SIGN.height,
            ];
            const points: Point[] = [place(event.clientX, event.clientY)];
            setLive([...points]);
            const { clientX, clientY } = event;
            pull(event, {
              move(x, y, now) {
                // A pen draws finer than the screen, so every step in between counts.
                for (const each of now.getCoalescedEvents?.() ?? []) points.push(place(each.clientX, each.clientY));
                points.push(place(clientX + x, clientY + y));
                setLive([...points]);
              },
              end() {
                setLive([]);
                draw([...lines, trace(points)]);
              },
            });
          }}
          className={cn(
            edged,
            "relative cursor-crosshair touch-none overflow-hidden rounded-[min(0.75rem,var(--btn-corner))] [--fill:var(--btn-well)]",
          )}
        >
          <svg
            ref={box}
            viewBox={`0 0 ${SIGN.width} ${SIGN.height}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="block w-full"
          >
            <path d={`M24 ${SIGN.height - 36}h${SIGN.width - 48}`} stroke="var(--btn-faint)" strokeWidth="1" />
            {lines.map((path, index) => (
              <path key={index} d={path} />
            ))}
            {live.length > 0 && <path d={trace(live)} />}
          </svg>
        </div>
      ) : (
        <div className="grid gap-2">
          <Input
            size={given.size}
            aria-label={labels?.name ?? "Your full name"}
            placeholder={labels?.name ?? "Your full name"}
            autoComplete={autofill ? "name" : undefined}
            disabled={disabled}
            value={typed}
            onValueChange={(next) => {
              setTyped(next);
              onValueChange?.(next.trim() ? { name: next.trim() } : null);
            }}
          />
          <p
            aria-hidden
            className={cn(
              edged,
              "m-0 truncate rounded-[min(0.75rem,var(--btn-corner))] px-6 py-5 text-[1.75rem] leading-tight italic [--fill:var(--btn-well)]",
              !typed && "text-(--btn-faint)",
            )}
          >
            {typed || (labels?.name ?? "Your full name")}
          </p>
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {byHand && (
          <Button
            size="small"
            variant="quiet"
            icon={<UndoIcon />}
            disabled={disabled || empty}
            onClick={() => draw(lines.slice(0, -1))}
          >
            {labels?.undo ?? "Undo"}
          </Button>
        )}
        <Button
          size="small"
          variant="quiet"
          disabled={disabled || empty}
          onClick={() => {
            if (byHand) draw([]);
            else {
              setTyped("");
              onValueChange?.(null);
            }
          }}
        >
          {labels?.clear ?? "Clear"}
        </Button>
        {tools?.(value)}
        {typing && (
          <Button
            size="small"
            variant="quiet"
            className="ms-auto"
            disabled={disabled}
            onClick={() => {
              setByHand(!byHand);
              onValueChange?.(
                byHand
                  ? typed.trim()
                    ? { name: typed.trim() }
                    : null
                  : lines.length
                    ? { path: lines.join("") }
                    : null,
              );
            }}
          >
            {byHand ? (labels?.type ?? "Type it instead") : (labels?.draw ?? "Draw it instead")}
          </Button>
        )}
      </div>
      {name && (
        <input type="hidden" name={name} value={value === null ? "" : "path" in value ? value.path : value.name} />
      )}
    </Framed>
  );
}
