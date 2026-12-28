"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { Clipboard } from "../clipboard";
import { Input } from "../input";
import { Switch } from "../switch";
import { ChoiceMenu, type MenuChoice } from "./choice-menu";
import { dress } from "./dress";

export type AccessPerson = {
  id: string;
  name: string;
  email?: string;
  /** A picture of them. Without one it is their initials. */
  avatar?: string;
  /** What they may do: the value of one of the roles. */
  role: string;
  /** Whose it is. Nobody can change that here. */
  owner?: boolean;
};
export type AccessRole = MenuChoice;

export const accessWords = {
  invite: "Invite by email",
  placeholder: "name@example.com",
  role: "Role",
  send: "Invite",
  wrong: "That is not an email address.",
  failed: "That did not work. Try again.",
  invited: (email: string) => `Invited ${email}`,
  owner: "Owner",
  remove: "Remove",
  roleOf: (name: string) => `Role of ${name}`,
  people: "People with access",
  link: "Anyone with the link",
  linkOn: "Everyone who has it can come in",
  linkOff: "Only the people above can come in",
  linkRole: "What the link lets people do",
  copy: "Copy the link",
};

export type AccessBaseProps = Omit<ComponentProps<"section">, "children" | "title"> &
  Look & {
    /** What is shared. */
    title?: ReactNode;
    /** Who can come in, when you keep that yourself. */
    people?: readonly AccessPerson[];
    defaultPeople?: readonly AccessPerson[];
    onPeopleChange?: (people: readonly AccessPerson[]) => void;
    /** What people may do. */
    roles?: readonly AccessRole[];
    /** Runs with an address and a role. With a promise it waits, and says so when that fails. */
    onInvite?: (email: string, role: string) => void | Promise<unknown>;
    /** The address of what is shared. With one, there is a switch for the link and a button to copy it. */
    link?: string;
    /** The role the link gives, or null while it is off, when you keep that yourself. */
    linkRole?: string | null;
    defaultLinkRole?: string | null;
    onLinkRoleChange?: (role: string | null) => void;
    /** Shows who has access, and nothing to change it. */
    readOnly?: boolean;
    /** A surface with a line around it, or nothing, such as in a Dialog. */
    variant?: "card" | "plain";
    /** Your own words for the buttons and messages. */
    labels?: Partial<typeof accessWords>;
  };

const NONE: readonly AccessPerson[] = [];
const ROLES: readonly AccessRole[] = [
  { value: "view", label: "Can view" },
  { value: "comment", label: "Can comment" },
  { value: "edit", label: "Can edit" },
];
/** Someone in the list: a face, a name, a quieter line, and what stands at the end. */
export const Person = ({
  name,
  hint,
  avatar,
  looks,
  faded,
  children,
}: {
  name: string;
  hint?: ReactNode;
  avatar?: string;
  looks: Look;
  faded?: boolean;
  children?: ReactNode;
}) => (
  <li className="flex min-h-11 min-w-0 items-center gap-2.5">
    <Avatar {...looks} name={name} src={avatar} size={32} aria-hidden className={cn(faded && "opacity-60")} />
    <span className="min-w-0 flex-1">
      <span className="block truncate font-medium">{name}</span>
      {hint && <span className="block truncate text-[0.8125rem] text-(--btn-muted)">{hint}</span>}
    </span>
    {children}
  </li>
);

export function AccessBase({
  title = "Share",
  people,
  defaultPeople = NONE,
  onPeopleChange,
  roles = ROLES,
  onInvite,
  link,
  linkRole,
  defaultLinkRole = null,
  onLinkRoleChange,
  readOnly = false,
  variant = "card",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  waiting,
  underLink,
  ...props
}: AccessBaseProps & {
  /** Rows for the ones who were asked and have not come yet. */
  waiting?: ReactNode;
  /** More about the link, while it is on. */
  underLink?: ReactNode;
}) {
  const id = useId();
  const say = { ...accessWords, ...labels };
  const looks = { accent, theme, motion, corners };
  const [list, setList] = useKept(people, defaultPeople, onPeopleChange);
  const [open, setOpen] = useKept(linkRole, defaultLinkRole, onLinkRoleChange);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(roles[0]?.value ?? "");
  const [state, setState] = useState<{ busy?: boolean; error?: string; done?: string }>({});

  const invite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim();
    if (!address || state.busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setState({ error: say.wrong });
    setState({ busy: true });
    try {
      await onInvite?.(address, role);
      setEmail("");
      setState({ done: say.invited(address) });
    } catch {
      setState({ error: say.failed });
    }
  };
  return (
    <section
      aria-labelledby={`${id}-title`}
      {...props}
      {...dress(
        { ...looks, className, style },
        "@container w-full min-w-0 text-start text-sm",
        variant === "card" && "rounded-(--btn-round) border border-(--btn-line) bg-(--btn-sheet) p-4",
      )}
    >
      <h3 id={`${id}-title`} className="font-semibold tracking-[-0.005em]">
        {title}
      </h3>
      {!readOnly && (
        <form noValidate onSubmit={invite} className="mt-3 flex flex-wrap items-start gap-2">
          <Input
            {...looks}
            type="email"
            aria-label={say.invite}
            placeholder={say.placeholder}
            autoComplete="off"
            value={email}
            error={state.error}
            disabled={state.busy}
            onValueChange={(next) => {
              setEmail(next);
              if (state.error || state.done) setState({});
            }}
            end={
              roles.length > 1 ? (
                <span className="-me-2.5 flex">
                  <ChoiceMenu looks={looks} label={say.role} value={role} choices={roles} onChoose={setRole} />
                </span>
              ) : undefined
            }
            className="min-w-0 flex-[1_1_15rem]"
          />
          <Button {...looks} type="submit" className="@max-xs:w-full" busy={state.busy} disabled={!email.trim()}>
            {say.send}
          </Button>
        </form>
      )}
      <p role="status" className="text-[0.8125rem] text-(--btn-muted) not-empty:mt-2">
        {state.done}
      </p>
      <ul ref={onScreen} role="list" aria-label={say.people} className="kazi-list mt-3 grid list-none gap-1">
        {list.map((person) => (
          <Person key={person.id} looks={looks} name={person.name} hint={person.email} avatar={person.avatar}>
            {person.owner || readOnly ? (
              <span className="px-3 text-[0.8125rem] text-(--btn-muted)">
                {person.owner ? say.owner : (roles.find(({ value }) => value === person.role)?.label ?? person.role)}
              </span>
            ) : (
              <ChoiceMenu
                looks={looks}
                label={say.roleOf(person.name)}
                value={person.role}
                choices={roles}
                onChoose={(next) =>
                  setList(list.map((each) => (each.id === person.id ? { ...each, role: next } : each)))
                }
                more={[
                  {
                    label: say.remove,
                    danger: true,
                    onSelect: () => setList(list.filter((each) => each.id !== person.id)),
                  },
                ]}
              />
            )}
          </Person>
        ))}
        {waiting}
      </ul>
      {link && (
        <div className="mt-3 border-t border-(--btn-line) pt-3">
          <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2">
            <Switch
              {...looks}
              size="small"
              className="min-w-0 flex-1"
              label={say.link}
              hint={open ? say.linkOn : say.linkOff}
              disabled={readOnly}
              checked={open !== null}
              onCheckedChange={(on) => setOpen(on ? (roles[0]?.value ?? "") : null)}
            />
            {open !== null && !readOnly && roles.length > 1 && (
              <ChoiceMenu looks={looks} label={say.linkRole} value={open} choices={roles} onChoose={setOpen} />
            )}
          </div>
          {open !== null && (
            <>
              {underLink}
              <Clipboard {...looks} mode="field" size="small" value={link} label={say.copy} className="mt-3 w-full" />
            </>
          )}
        </div>
      )}
    </section>
  );
}
