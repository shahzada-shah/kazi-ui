"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar, AvatarGroup } from "../avatar";
import { Popover } from "../popover";
import { Person } from "./access-base";
import { line } from "./button-parts";
import { dress } from "./dress";

export type PresentPerson = {
  id: string;
  name: string;
  /** A picture of them. Without one it is their initials. */
  avatar?: string;
  /** What they are doing now. */
  state?: "editing" | "viewing" | "away";
  /** Where they are, such as the name of a section. */
  place?: string;
};

export type PresenceBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Who is here. */
    people?: readonly PresentPerson[];
    /** How many faces show. The rest become a number. */
    max?: number;
    /** How wide a face is, in pixels. */
    size?: number;
    /** Leaves out the words beside the faces. They are still read out. */
    hideText?: boolean;
    /** What the list is called. */
    label?: string;
    /** What each state is called. */
    states?: Partial<Record<NonNullable<PresentPerson["state"]>, string>>;
  };

const NONE: readonly PresentPerson[] = [];
const names = { editing: "Editing", viewing: "Viewing", away: "Away" };

export function PresenceBase({
  people = NONE,
  max = 4,
  size = 28,
  hideText = false,
  label = "Who is here",
  states,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  end,
  ...props
}: PresenceBaseProps & {
  /** Stands at the end of the row of someone in the list. */
  end?: (person: PresentPerson) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const called = { ...names, ...states };
  const doing = ({ state = "viewing", place }: PresentPerson, inside = false) =>
    [inside ? called[state].toLowerCase() : called[state], place].filter(Boolean).join(" ");
  // Who is at work says the most, so they come first.
  const first = people.find(({ state }) => state === "editing") ?? people[0];
  const rest = people.length - 1;
  const text = first ? `${first.name}, ${doing(first, true)}${rest > 0 ? `, and ${rest} more` : ""}` : "Nobody is here";
  return (
    <div
      {...props}
      {...dress({ ...looks, className, style }, "flex min-w-0 max-w-full items-center gap-2.5 text-[0.8125rem]")}
    >
      {people.length > 0 && (
        <Popover
          {...looks}
          title={label}
          className="w-72 p-3"
          content={
            <ul
              ref={onScreen}
              role="list"
              className="kazi-list mt-1 grid max-h-72 list-none gap-0.5 overflow-y-auto [scrollbar-width:thin]"
            >
              {people.map((person) => (
                <Person
                  key={person.id}
                  looks={looks}
                  name={person.name}
                  hint={doing(person)}
                  avatar={person.avatar}
                  faded={person.state === "away"}
                >
                  {end?.(person)}
                </Person>
              ))}
            </ul>
          }
        >
          <button
            type="button"
            aria-label={`${label}: ${people.length}`}
            className={cn("flex cursor-pointer rounded-full", line)}
          >
            <AvatarGroup {...looks} max={max} size={size} aria-hidden>
              {people.map((person) => (
                <Avatar key={person.id} {...looks} name={person.name} src={person.avatar} size={size} />
              ))}
            </AvatarGroup>
          </button>
        </Popover>
      )}
      <span role="status" className={cn("min-w-0 truncate text-(--btn-muted)", hideText && "sr-only")}>
        {text}
      </span>
    </div>
  );
}
