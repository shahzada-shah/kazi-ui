"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { fact } from "./button-parts";
import { SettingCard, useAsk, type SettingCardProps } from "./setting-parts";

export type MatrixRole = {
  id: string;
  label: string;
  /** It always may do everything, and cannot be changed. */
  locked?: boolean;
};
export type MatrixPermission = {
  id: string;
  label: string;
  hint?: string;
  /** What it is about. Those with the same word stand together. */
  group?: string;
};
/** The permissions of each role. */
export type RoleGrants = Readonly<Record<string, readonly string[]>>;

export type RolesBaseProps = SettingCardProps & {
  /** Who: a column each. */
  roles?: readonly MatrixRole[];
  /** What they may do: a row each. */
  permissions?: readonly MatrixPermission[];
  /** What is saved now. */
  value?: RoleGrants;
  /** Runs when someone saves. With a promise it waits, and keeps the changes when that fails. */
  onSave?: (value: RoleGrants) => void | Promise<unknown>;
  /** Only to look at. */
  readOnly?: boolean;
};

const NOTHING: readonly never[] = [];
const NONE: RoleGrants = {};

export function RolesBase({
  title = "Permissions",
  roles = NOTHING,
  permissions = NOTHING,
  value = NONE,
  onSave,
  readOnly = false,
  headEnd,
  groupCell,
  added = NOTHING,
  onDropped,
  ...props
}: RolesBaseProps & {
  /** Stands under the name of a role. */
  headEnd?: (role: MatrixRole, now: RoleGrants, change: (next: RoleGrants) => void) => ReactNode;
  /** Stands in the row with the name of a group. */
  groupCell?: (
    role: MatrixRole,
    inGroup: readonly MatrixPermission[],
    now: RoleGrants,
    change: (next: RoleGrants) => void,
  ) => ReactNode;
  /** Roles that are not saved yet. */
  added?: readonly MatrixRole[];
  /** Runs when the changes are thrown away or saved. */
  onDropped?: () => void;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [draft, setDraft] = useState<RoleGrants | null>(null);
  const [sent, setSent] = useState<RoleGrants | null>(null);
  const { busy, failed, ask } = useAsk();
  // What was saved stands until the app gives something else.
  const [given, setGiven] = useState(value);
  if (given !== value) {
    setGiven(value);
    setSent(null);
  }
  const saved = sent ?? value;
  const now = draft ?? saved;
  const all = [...roles, ...added];
  const has = (role: MatrixRole, id: string, from = now) => role.locked || Boolean(from[role.id]?.includes(id));
  const groups = [...new Set(permissions.map(({ group }) => group ?? ""))];
  const changes = all.flatMap((role) => {
    const plus = permissions.filter(({ id }) => has(role, id) && !has(role, id, saved));
    const minus = permissions.filter(({ id }) => !has(role, id) && has(role, id, saved));
    const fresh = added.includes(role) && !(role.id in saved);
    return plus.length || minus.length || fresh ? [{ role, plus, minus, fresh }] : [];
  });
  const count = changes.reduce((sum, { plus, minus, fresh }) => sum + (fresh ? 1 : plus.length + minus.length), 0);
  const drop = () => {
    setDraft(null);
    onDropped?.();
  };
  const listed = (items: readonly MatrixPermission[]) => items.map(({ label }) => label.toLowerCase()).join(", ");
  return (
    <SettingCard
      {...props}
      title={title}
      name="Permissions"
      foot={
        count > 0 && (
          <>
            <div role="status" className="grid min-w-0 flex-1 basis-64 gap-0.5 text-[0.8125rem] text-(--btn-muted)">
              <span className="font-medium text-(--btn-text)">
                <span className={fact}>{count}</span> {count === 1 ? "change" : "changes"}, not saved yet
              </span>
              {changes.map(({ role, plus, minus, fresh }) => (
                <span key={role.id} className="text-pretty">
                  {role.label}
                  {fresh ? " is new" : ""}
                  {plus.length > 0 && !fresh && <> may also {listed(plus)}</>}
                  {plus.length > 0 && !fresh && minus.length > 0 && ", and"}
                  {minus.length > 0 && <> may no longer {listed(minus)}</>}.
                </span>
              ))}
              {failed && <span className="text-(--btn-red)">That could not be saved. Try again.</span>}
            </div>
            <div className="ms-auto flex gap-1.5">
              <Button {...looks} size="small" variant="quiet" disabled={busy} onClick={drop}>
                Undo all
              </Button>
              <Button
                {...looks}
                size="small"
                busy={busy}
                onClick={() =>
                  void ask<unknown>(
                    () => onSave?.(now),
                    () => {
                      setSent(now);
                      setDraft(null);
                    },
                  )
                }
              >
                Save
              </Button>
            </div>
          </>
        )
      }
    >
      <div className="[contain:inline-size] overflow-x-auto border-t border-(--btn-line) [scrollbar-width:thin]">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky start-0 z-1 h-11 bg-(--btn-panel) ps-(--in) pe-3 text-start text-[0.8125rem] font-normal text-(--btn-muted)"
              >
                People may
              </th>
              {all.map((role) => (
                <th
                  key={role.id}
                  scope="col"
                  className="w-px px-3 text-center font-medium whitespace-nowrap last:pe-(--in)"
                >
                  <span className="inline-flex items-center justify-center gap-0.5">
                    {role.label}
                    {!readOnly && headEnd?.(role, now, setDraft)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group) => {
            const each = permissions.filter((permission) => (permission.group ?? "") === group);
            return (
              <tbody key={group}>
                {group && (
                  <tr className="border-t border-(--btn-line) bg-(--btn-well)">
                    <th
                      scope="rowgroup"
                      colSpan={groupCell ? 1 : all.length + 1}
                      className={cn(
                        "h-9 px-(--in) text-start text-[0.8125rem] font-medium",
                        groupCell && "sticky start-0 z-1 bg-(--btn-well)",
                      )}
                    >
                      {group}
                    </th>
                    {groupCell &&
                      all.map((role) => (
                        <td key={role.id} className="px-3 text-center align-middle last:pe-(--in)">
                          <span className="inline-flex">{groupCell(role, each, now, setDraft)}</span>
                        </td>
                      ))}
                  </tr>
                )}
                {each.map((permission) => (
                  <tr key={permission.id} className="border-t border-(--btn-line)">
                    <th
                      scope="row"
                      className="sticky start-0 z-1 min-w-32 bg-(--btn-panel) py-2.5 ps-(--in) pe-3 text-start font-normal"
                    >
                      <span className="grid gap-0.5">
                        <span>{permission.label}</span>
                        {permission.hint && (
                          <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">{permission.hint}</span>
                        )}
                      </span>
                    </th>
                    {all.map((role) => {
                      const on = has(role, permission.id);
                      return (
                        <td
                          key={role.id}
                          className={cn(
                            "px-3 text-center align-middle transition-colors duration-150 last:pe-(--in)",
                            on !== has(role, permission.id, saved) && "bg-(--btn-soft)",
                          )}
                        >
                          <span className="inline-flex">
                            <Checkbox
                              {...looks}
                              aria-label={`${role.label} may ${permission.label.toLowerCase()}`}
                              checked={on}
                              disabled={role.locked || readOnly || busy}
                              onCheckedChange={(next) =>
                                setDraft({
                                  ...now,
                                  [role.id]: permissions
                                    .map(({ id }) => id)
                                    .filter((id) => (id === permission.id ? next : has(role, id))),
                                })
                              }
                            />
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </SettingCard>
  );
}
