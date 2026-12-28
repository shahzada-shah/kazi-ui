"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { hue, fact } from "./button-parts";
import { dress, panel } from "./dress";
import { writeQuantity } from "./quantity";

export type Phasor = {
  id: string;
  /** Its name, such as `V1`. */
  name: string;
  /** How large it is. */
  size: number;
  /** Where it points, in degrees. 0 is to the right, and it goes against the clock. */
  angle: number;
  /** What it is counted in. Each unit has a scale of its own. */
  unit?: string;
};
export type PhasorBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The arrows, all from the middle. */
    phasors?: readonly Phasor[];
    /** What it is, for screen readers. */
    label?: string;
    /** How large the circle is, in pixels. */
    size?: number;
    /** Marks the angle from one to another, by their ids. */
    between?: readonly [from: string, to: string];
    /** Lists each one beside it, with its size and angle. */
    list?: boolean;
    /** What it says without phasors. */
    empty?: ReactNode;
  };

const NONE: readonly Phasor[] = [];
/** How long the longest arrow is. */
export const R = 100;
/** Between −180 and 180, the way angles are written. */
export const turnOf = (angle: number) => {
  const turn = ((((angle + 180) % 360) + 360) % 360) - 180;
  return turn === -180 ? 180 : turn;
};
export const writeAngle = (angle: number) => `${(Math.round(turnOf(angle) * 10) / 10).toString().replace("-", "−")}°`;

/** The largest of each unit. */
export const scalesOf = (phasors: readonly Phasor[]): ReadonlyMap<string, number> => {
  const most = new Map<string, number>();
  for (const { unit = "", size } of phasors) most.set(unit, Math.max(most.get(unit) ?? 0, Math.abs(size)));
  return new Map([...most].map(([unit, size]) => [unit, size || 1]));
};
/** Where something lies, in the drawing. */
export const spot = (angle: number, far: number) => {
  const turn = (angle * Math.PI) / 180;
  // Rounded, since a server and a browser may differ in the last digit.
  const round = (value: number) => Math.round(value * 100) / 100;
  return [round(Math.cos(turn) * far), round(-Math.sin(turn) * far)] as const;
};

export function PhasorBase({
  phasors = NONE,
  label = "Phasor diagram",
  size = 240,
  between,
  list = true,
  empty = "No phasors",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  scales,
  over,
  foot,
  ...props
}: PhasorBaseProps & {
  /** What a full arrow of each unit is. Left out, it is the largest one. */
  scales?: ReadonlyMap<string, number>;
  /** Drawn over the arrows. */
  over?: ReactNode;
  foot?: ReactNode;
}) {
  const [near, setNear] = useState<string | null>(null);
  const units = [...new Set(phasors.map(({ unit = "" }) => unit))];
  const most = scales ?? scalesOf(phasors);
  const [one, two] = (between ?? []).map((id) => phasors.find((each) => each.id === id));
  const apart = one && two ? turnOf(two.angle - one.angle) : 0;
  const ends = phasors
    .filter(({ size, unit = "" }) => Math.abs(size) > 0.8 * most.get(unit)!)
    .map(({ size, angle }) => (size < 0 ? angle + 180 : angle));
  const paint = ({ id }: Phasor) => hue(phasors.findIndex((each) => each.id === id));
  const dash = (unit: string) => (units.indexOf(unit) % 2 ? "5 3.5" : undefined);
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      {phasors.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 py-5">
          <svg
            ref={onScreen}
            role={over ? "group" : "img"}
            aria-label={`${label}: ${phasors.map((each) => `${each.name} ${writeQuantity(each.size, each.unit)} at ${writeAngle(each.angle)}`).join(", ")}`}
            width={size}
            height={size}
            viewBox="-136 -136 272 272"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="max-w-full shrink-0"
          >
            <circle r={R} className="stroke-(--btn-faint)" />
            <circle r={R / 2} className="stroke-(--btn-line)" />
            <path
              d={Array.from({ length: 12 }, (_, i) => {
                const main = i % 3 === 0;
                return `M${spot(i * 30, main ? 0 : R - 5).join(" ")}L${spot(i * 30, R).join(" ")}`;
              }).join("")}
              className="stroke-(--btn-line)"
            />
            {[0, 90, 180, -90].map((angle) => {
              // Gives way to the name of an arrow that ends there.
              if (ends.some((each) => Math.abs(turnOf(each - angle)) < 14)) return null;
              const [x, y] = spot(angle, R + 23);
              return (
                <text
                  key={angle}
                  x={x}
                  y={y + 3.5}
                  textAnchor="middle"
                  fontSize="9.5"
                  className="fill-(--btn-muted) font-mono"
                >
                  {writeAngle(angle)}
                </text>
              );
            })}
            {one && two && Math.abs(apart) >= 1 && (
              <>
                <path
                  d={`M${spot(one.angle, 34).join(" ")}A34 34 0 0 ${apart > 0 ? 0 : 1} ${spot(two.angle, 34).join(" ")}`}
                  strokeWidth="1.5"
                  className="stroke-(--btn-live)"
                />
                <text
                  x={spot(one.angle + apart / 2, 52)[0]}
                  y={spot(one.angle + apart / 2, 52)[1] + 4}
                  textAnchor="middle"
                  fontSize="11"
                  className="fill-(--btn-text) font-mono"
                >
                  {writeAngle(Math.abs(apart))}
                </text>
              </>
            )}
            {phasors.map((each) => {
              // One with no size still has a place, but no arrow.
              const far = (Math.abs(each.size) / most.get(each.unit ?? "")!) * R;
              const angle = each.size < 0 ? each.angle + 180 : each.angle;
              const [x, y] = spot(angle, far);
              const [lx, ly] = spot(angle, far + 15);
              const quiet = near !== null && near !== each.id;
              const [ax, ay] = spot(angle + 155, 10);
              const [bx, by] = spot(angle - 155, 10);
              return (
                <g
                  key={each.id}
                  onPointerEnter={() => setNear(each.id)}
                  onPointerLeave={() => setNear(null)}
                  className={cn("kazi-out transition-opacity duration-150", quiet && "opacity-25")}
                >
                  <path d={`M0 0L${x} ${y}`} stroke="transparent" strokeWidth="14" />
                  <path
                    d={`M0 0L${x} ${y}`}
                    strokeWidth="2"
                    strokeDasharray={dash(each.unit ?? "")}
                    stroke={paint(each)}
                  />
                  {far > 0 && (
                    <path
                      d={`M${x} ${y}l${ax} ${ay}l${Math.round((bx - ax) * 100) / 100} ${Math.round((by - ay) * 100) / 100}Z`}
                      fill={paint(each)}
                    />
                  )}
                  <text
                    x={lx}
                    y={ly + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="500"
                    className="fill-(--btn-text)"
                  >
                    {each.name}
                  </text>
                </g>
              );
            })}
            <circle r="3.5" strokeWidth="1.5" className="fill-(--btn-panel) stroke-(--btn-live)" />
            {over}
          </svg>
          {list && (
            <table aria-label={label} className="border-collapse">
              <tbody>
                {phasors.map((each) => (
                  <tr
                    key={each.id}
                    onPointerEnter={() => setNear(each.id)}
                    onPointerLeave={() => setNear(null)}
                    className={cn("transition-opacity duration-150", near !== null && near !== each.id && "opacity-50")}
                  >
                    <td className="py-1.5 pe-3">
                      <svg aria-hidden width="18" height="8" fill="none" className="block">
                        <path
                          d="M1 4H17"
                          strokeWidth="2"
                          strokeDasharray={dash(each.unit ?? "")}
                          stroke={paint(each)}
                        />
                      </svg>
                    </td>
                    <th scope="row" className="py-1.5 pe-6 text-start font-medium">
                      {each.name}
                    </th>
                    <td className={cn("py-1.5 pe-6 text-end", fact)}>{writeQuantity(each.size, each.unit)}</td>
                    <td className={cn("py-1.5 text-end text-(--btn-muted)", fact)}>{writeAngle(each.angle)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      {foot}
    </div>
  );
}
