"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";

export type LadderContact = {
  /** The name of the tag it reads. */
  tag: string;
  /** Lets power through while the tag is off. */
  not?: boolean;
};
export type LadderPart =
  | LadderContact
  /** Rows under each other. Power gets through when it does in one of them. */
  | { any: readonly (readonly LadderContact[])[] };
export type LadderCoil = {
  /** The name of the tag it writes. */
  tag: string;
  /** Follows the rung, or only turns the tag on or off and leaves it so. */
  kind?: "follow" | "set" | "reset";
};
export type LadderRung = {
  id: string;
  /** What it does, in a few words. */
  note?: ReactNode;
  /** What power has to get through, from the left. */
  when: readonly LadderPart[];
  /** What it turns on. */
  then: LadderCoil | readonly LadderCoil[];
};
export type LadderBaseProps = Omit<ComponentProps<"div">, "children" | "onChange"> &
  Look & {
    /** The rungs, from the top. */
    rungs?: readonly LadderRung[];
    /** The tags that are on. */
    on?: readonly string[];
    /** What it is, for screen readers. */
    label?: string;
    /** Runs with the name of a tag someone pressed. */
    onTagPress?: (tag: string) => void;
    /** What it says without rungs. */
    empty?: ReactNode;
  };

const NONE: readonly LadderRung[] = [];
const OFF: readonly string[] = [];
export const coilsOf = ({ then }: LadderRung) => (Array.isArray(then) ? then : [then]) as readonly LadderCoil[];
const passes = (contact: LadderContact, on: ReadonlySet<string>) => on.has(contact.tag) !== Boolean(contact.not);

/** Whether power gets through a part of a rung. */
export const partPasses = (part: LadderPart, on: ReadonlySet<string>): boolean =>
  "any" in part ? part.any.some((row) => row.every((each) => passes(each, on))) : passes(part, on);
export const rungPasses = (rung: LadderRung, on: ReadonlySet<string>) =>
  rung.when.every((part) => partPasses(part, on));

/** In words, for people who cannot see it. */
const spell = (contact: LadderContact) => `${contact.tag} is ${contact.not ? "off" : "on"}`;
const spellPart = (part: LadderPart) =>
  "any" in part ? `(${part.any.map((row) => row.map(spell).join(" and ")).join(", or ")})` : spell(part);
const coilWords = { follow: "turns on", set: "sets", reset: "resets" };

const Wire = ({ live, className }: { live: boolean; className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "block min-w-3 flex-1 transition-colors duration-150 motion-reduce:transition-none",
      live ? "kazi-run h-0.5 bg-(--btn-live)" : "h-px bg-(--btn-faint)",
      className,
    )}
  />
);

export function LadderBase({
  rungs = NONE,
  on = OFF,
  label = "Ladder diagram",
  onTagPress,
  empty = "No rungs",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  hint = "",
  ...props
}: LadderBaseProps & {
  /** Added to the name of a tag, to say what a press does. */
  hint?: string;
}) {
  const [near, setNear] = useState<string | null>(null);
  const tags = new Set(on);

  /** One tag. All its other places show which they are while someone points at it. */
  const spot = (tag: string, name: string, sign: ReactNode, live: boolean) => {
    const inside = (
      <>
        <span
          className={cn(
            "max-w-32 truncate px-1.5 text-center",
            fact,
            "text-[0.75rem] leading-5",
            near === tag ? "rounded-[3px] bg-(--btn-soft-hover) text-(--btn-tone)" : "text-(--btn-muted)",
          )}
        >
          {tag}
        </span>
        <span className="flex h-7 w-full items-center">{sign}</span>
      </>
    );
    const shape = cn("flex shrink-0 flex-col items-center", live ? "text-(--btn-live)" : "text-(--btn-muted)");
    const watch = {
      title: tag,
      onPointerEnter: () => setNear(tag),
      onPointerLeave: () => setNear(null),
    };
    return onTagPress ? (
      <button
        type="button"
        {...watch}
        aria-label={`${name}${hint}`}
        onFocus={() => setNear(tag)}
        onBlur={() => setNear(null)}
        onClick={() => onTagPress(tag)}
        className={cn(shape, "cursor-default rounded-[3px]", lineInside)}
      >
        {inside}
      </button>
    ) : (
      <span aria-hidden {...watch} className={shape}>
        {inside}
      </span>
    );
  };
  const contact = (each: LadderContact, fed: boolean) => {
    const live = passes(each, tags);
    return spot(
      each.tag,
      `${each.tag}, ${tags.has(each.tag) ? "on" : "off"}`,
      <>
        <Wire live={fed} />
        <svg
          aria-hidden
          width="20"
          height="22"
          viewBox="0 0 20 22"
          fill="none"
          stroke="currentColor"
          className="-mx-px"
        >
          {live && <rect x="5" y="2" width="10" height="18" className="fill-(--btn-on-soft)" stroke="none" />}
          <path d="M4 2V20M16 2V20" strokeWidth={live ? 2 : 1.25} />
          <path d={`M0 11H4M16 11H20`} strokeWidth={fed && live ? 2 : 1} />
          {each.not && <path d="M5 19L15 3" strokeWidth={live ? 1.75 : 1.25} />}
        </svg>
        <Wire live={fed && live} />
      </>,
      live,
    );
  };
  const coil = (each: LadderCoil, live: boolean) =>
    spot(
      each.tag,
      `${each.tag}, ${tags.has(each.tag) ? "on" : "off"}`,
      <>
        <Wire live={live} />
        <svg
          aria-hidden
          width="30"
          height="22"
          viewBox="0 0 30 22"
          fill="none"
          stroke="currentColor"
          className="-mx-px"
        >
          <circle
            cx="15"
            cy="11"
            r="9"
            strokeWidth={live ? 2 : 1.25}
            className={live ? "fill-(--btn-on-soft)" : undefined}
          />
          <path d="M0 11H6M24 11H30" strokeWidth={live ? 2 : 1} />
          {each.kind && each.kind !== "follow" && (
            <text
              x="15"
              y="14.75"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fill="currentColor"
              stroke="none"
              className="font-mono"
            >
              {each.kind === "set" ? "S" : "R"}
            </text>
          )}
        </svg>
        <Wire live={live} />
      </>,
      live,
    );

  return (
    <div
      role="group"
      aria-label={label}
      // It scrolls sideways where there is no room, also with the arrow keys.
      tabIndex={0}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "w-full min-w-0 overflow-x-auto text-start text-sm outline-none",
        lineInside,
      )}
    >
      {rungs.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <ol ref={onScreen} role="list" dir="ltr" className="kazi-list m-0 w-max min-w-full list-none px-4 py-4">
          {rungs.map((rung, index) => {
            const live = rungPasses(rung, tags);
            const coils = coilsOf(rung);
            let fed = true;
            return (
              <li key={rung.id} className="border-x-2 border-(--btn-muted) pb-5 last:pb-1">
                <p className="flex gap-3 px-3 pb-1.5 text-[0.8125rem]">
                  <span className={cn("text-(--btn-muted)", fact, "leading-5")}>{index + 1}</span>
                  <span>{rung.note}</span>
                  <span className="sr-only">
                    {`When ${rung.when.map(spellPart).join(" and ")}, it ${coils
                      .map(({ tag, kind = "follow" }) => `${coilWords[kind]} ${tag}`)
                      .join(" and ")}. Power ${live ? "gets" : "does not get"} through.`}
                  </span>
                </p>
                <div className="flex items-start">
                  {rung.when.map((part, place) => {
                    const before = fed;
                    const through = partPasses(part, tags);
                    fed = fed && through;
                    if (!("any" in part)) return <div key={place}>{contact(part, before)}</div>;
                    return (
                      <div key={place} className="flex items-start">
                        <Wire live={before} className="mt-[calc(2.125rem-0.5px)] w-3 flex-none" />
                        <div className="grid">
                          {part.any.map((row, at) => {
                            let inside = before;
                            return (
                              <div
                                key={at}
                                className={cn(
                                  "relative flex items-start",
                                  // The sides of the branch, from the middle of the row above to the middle of this one.
                                  at > 0 && "mt-1",
                                )}
                              >
                                {at > 0 &&
                                  (["left-0", "right-0"] as const).map((side) => (
                                    <span
                                      key={side}
                                      aria-hidden
                                      className={cn(
                                        "absolute bottom-[0.875rem] h-[3.25rem] w-px bg-(--btn-faint)",
                                        side,
                                      )}
                                    />
                                  ))}
                                {row.map((each, spotAt) => {
                                  const now = inside;
                                  inside = inside && passes(each, tags);
                                  return <div key={spotAt}>{contact(each, now)}</div>;
                                })}
                                <Wire live={inside} className="mt-[calc(2.125rem-0.5px)]" />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  <Wire live={live} className="mt-[calc(2.125rem-0.5px)] min-w-8" />
                  <div className="grid gap-1">
                    {coils.map((each) => (
                      <div key={each.tag}>{coil(each, live)}</div>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
