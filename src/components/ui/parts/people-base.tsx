"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "../avatar";
import { Input } from "../input";
import { ChoiceMenu } from "./choice-menu";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { SearchIcon } from "./signs";
import { ToggleGroupBase } from "./toggle-group-base";

export type DirectoryPerson = {
  id: string;
  name: string;
  /** What they do. */
  role?: string;
  /** Whom they work with. */
  team?: string;
  email?: string;
  /** A picture of them. Without one it is their initials. */
  avatar?: string;
  /** Leads to more about them. */
  href?: string;
};
export type PeopleBaseProps<Person extends DirectoryPerson = DirectoryPerson> = SettingCardProps & {
  /** Everyone there is. */
  people?: readonly Person[];
  /** How they show at the start: as a list, or as a table. */
  defaultView?: "list" | "table";
  /** Leaves out the buttons to change how they show. */
  hideViews?: boolean;
  /** The most it is high, such as `24rem`. It scrolls after that. */
  maxHeight?: string;
};

const NOTHING: readonly never[] = [];
const bare = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function PeopleBase<Person extends DirectoryPerson = DirectoryPerson>({
  title = "People",
  people = NOTHING,
  defaultView = "list",
  hideViews = false,
  maxHeight = "26rem",
  more = NOTHING,
  first,
  ...props
}: Omit<PeopleBaseProps<Person>, "defaultView"> & {
  defaultView?: string;
  /** Other ways to show them. */
  more?: readonly { value: string; label: string; draw: (shown: readonly Person[]) => ReactNode }[];
  first?: string;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [view, setView] = useState(first ?? defaultView);
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState("");
  const teams = [...new Set(people.flatMap((person) => person.team ?? []))].sort((a, b) => a.localeCompare(b));
  const wanted = bare(query).split(/\s+/).filter(Boolean);
  const shown = people.filter((person) => {
    const all = bare([person.name, person.role, person.team, person.email].filter(Boolean).join(" "));
    return (!team || person.team === team) && wanted.every((word) => all.includes(word));
  });
  const name = (person: Person) =>
    person.href ? (
      <a
        href={person.href}
        className="rounded-[0.25rem] text-inherit no-underline decoration-(--btn-faint) underline-offset-4 outline-none hover:underline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-(--btn-muted)"
      >
        {person.name}
      </a>
    ) : (
      person.name
    );
  const mail = (person: Person) =>
    person.email && (
      <a
        href={`mailto:${person.email}`}
        className="text-(--btn-muted) no-underline decoration-(--btn-faint) underline-offset-4 transition-colors duration-150 hover:text-(--btn-text) hover:underline"
      >
        {person.email}
      </a>
    );
  const other = more.find(({ value }) => value === view);
  return (
    <SettingCard
      {...props}
      title={title}
      name="People"
      said={query || team ? `${shown.length} found` : ""}
      end={
        !hideViews && (
          <ToggleGroupBase
            {...looks}
            size="small"
            label="Show as"
            items={[
              { value: "list", label: "List" },
              { value: "table", label: "Table" },
              ...more.map(({ value, label }) => ({ value, label })),
            ]}
            value={view}
            onValueChange={(next) => next && setView(next)}
          />
        )
      }
    >
      <div className={cn(settingRow, "flex items-center gap-2 py-2.5")}>
        <Input
          {...looks}
          type="search"
          size="small"
          className="min-w-0 flex-1"
          aria-label="Search people"
          placeholder="Search"
          icon={<SearchIcon />}
          clearable
          value={query}
          onValueChange={setQuery}
        />
        {teams.length > 1 && (
          <ChoiceMenu
            looks={looks}
            className="-me-2"
            label="Team"
            value={team}
            choices={[{ value: "", label: "All teams" }, ...teams.map((each) => ({ value: each, label: each }))]}
            onChoose={setTeam}
          />
        )}
      </div>
      {shown.length === 0 ? (
        <Nothing>{people.length ? "Nobody fits" : "Nobody is here yet"}</Nothing>
      ) : other ? (
        other.draw(shown)
      ) : view === "table" ? (
        <div
          role="region"
          aria-label="People, as a table"
          tabIndex={0}
          className="overflow-auto border-t border-(--btn-line) outline-none [contain:inline-size] [scrollbar-width:thin] focus-visible:outline-1 focus-visible:-outline-offset-3 focus-visible:outline-(--btn-muted)"
          style={{ maxHeight }}
        >
          <table className="w-full border-separate border-spacing-0 text-[0.8125rem]">
            <thead className="sticky top-0 z-1 bg-(--btn-panel) text-(--btn-muted)">
              <tr>
                {["Name", "Role", "Team", "Email"].map((word) => (
                  <th
                    key={word}
                    scope="col"
                    className="h-9 border-b border-(--btn-line) px-3 text-start font-normal first:ps-(--in)! last:pe-(--in)!"
                  >
                    {word}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((person) => (
                <tr key={person.id} className="[&>*]:border-b [&>*]:border-(--btn-line) last:[&>*]:border-0">
                  <th scope="row" className="py-2 ps-(--in) pe-3 text-start font-medium whitespace-nowrap">
                    <span className="flex items-center gap-2.5">
                      <Avatar {...looks} aria-hidden name={person.name} src={person.avatar} size={24} />
                      {name(person)}
                    </span>
                  </th>
                  {[person.role, person.team, mail(person)].map((cell, index) => (
                    <td key={index} className="px-3 py-2 whitespace-nowrap text-(--btn-muted) last:pe-(--in)!">
                      {cell || "–"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul
          ref={onScreen}
          className="kazi-list m-0 list-none overflow-y-auto border-t border-(--btn-line) p-0 [scrollbar-width:thin]"
          style={{ maxHeight }}
        >
          {shown.map((person) => (
            <li key={person.id} className={cn(settingRow, "flex items-center gap-3 py-2.5 first:border-0")}>
              <Avatar {...looks} aria-hidden name={person.name} src={person.avatar} size={36} />
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate font-medium">{name(person)}</span>
                <span className="truncate text-[0.8125rem] text-(--btn-muted)">
                  {[person.role, person.team].filter(Boolean).join(", ")}
                </span>
              </div>
              <span className="max-w-[45%] truncate text-[0.8125rem] max-sm:hidden">{mail(person)}</span>
            </li>
          ))}
        </ul>
      )}
    </SettingCard>
  );
}
