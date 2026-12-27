"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Input } from "../input";
import { CopyButton } from "./copy-button";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { EditIcon, EyeIcon, EyeOffIcon, TrashIcon } from "./signs";

export type EnvVariable = {
  /** Its name, such as `DATABASE_URL`. */
  key: string;
  value: string;
  /** It is no secret, so it is not hidden. */
  open?: boolean;
};

export type EnvBaseProps<Item extends EnvVariable = EnvVariable> = SettingCardProps & {
  /** The variables, when you keep them yourself. */
  variables?: readonly Item[];
  /** The variables at the start. */
  defaultVariables?: readonly Item[];
  /** Runs with all of them after every change. */
  onVariablesChange?: (variables: readonly Item[]) => void;
  /** Only to look at. */
  readOnly?: boolean;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];
export const goodName = (key: string) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(key);

export function EnvBase<Item extends EnvVariable = EnvVariable>({
  title = "Environment variables",
  variables,
  defaultVariables = NOTHING,
  onVariablesChange,
  readOnly = false,
  empty = "No variables yet",
  sealed = false,
  tools,
  first,
  note,
  fields,
  shows,
  fill,
  ...props
}: EnvBaseProps<Item> & {
  /** Values can be written, and never be read again. */
  sealed?: boolean;
  /** Stands beside the button that adds one. */
  tools?: ReactNode;
  /** Stands over the rows. */
  first?: (all: readonly Item[], change: (next: readonly Item[]) => void) => ReactNode;
  /** Stands under the name. */
  note?: (item: Item) => ReactNode;
  /** Stands under the two fields of the form. */
  fields?: ReactNode;
  /** Whether it belongs to what is shown now. */
  shows?: (item: Item) => boolean;
  /** Runs when the form opens, with what is changed there. What it gives back is added when it is saved. */
  fill?: { open: (item?: Item) => void; read: () => Partial<Item> };
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [kept, setKept] = useKept<readonly Item[]>(variables, defaultVariables, onVariablesChange);
  const [seen, setSeen] = useState<readonly string[]>([]);
  const [form, setForm] = useState<{ was: string | null; key: string; value: string; tried: boolean } | null>(null);
  const [said, setSaid] = useState("");
  const add = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const open = (item?: Item) => {
    fill?.open(item);
    setForm({ was: item?.key ?? null, key: item?.key ?? "", value: item && !sealed ? item.value : "", tried: false });
  };
  const close = () => {
    const was = form?.was;
    setForm(null);
    requestAnimationFrame(() =>
      (was ? list.current?.querySelector<HTMLElement>(`[data-edit="${CSS.escape(was)}"]`) : add.current)?.focus(),
    );
  };
  const key = form?.key.trim() ?? "";
  const wrong = !form
    ? ""
    : !key
      ? "Give it a name."
      : !goodName(key)
        ? "Use letters, numbers and _, and no number at the start."
        : key !== form.was && kept.some((item) => item.key === key)
          ? `There is already a ${key}.`
          : "";
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!form) return;
    if (wrong) return setForm({ ...form, tried: true });
    const more = fill?.read();
    const value =
      sealed && form.was && !form.value ? (kept.find((item) => item.key === form.was)?.value ?? "") : form.value;
    const next = { ...kept.find((item) => item.key === form.was), ...more, key, value } as Item;
    setKept(form.was ? kept.map((item) => (item.key === form.was ? next : item)) : [...kept, next]);
    setSaid(`Saved ${key}`);
    close();
  };
  const editor = form && (
    <form onSubmit={save} onKeyDown={(event) => event.key === "Escape" && close()} className="grid gap-3">
      <div className="grid items-start gap-3 sm:grid-cols-[2fr_3fr]">
        <Input
          {...looks}
          autoFocus
          size="small"
          label="Name"
          placeholder="DATABASE_URL"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="[&_input]:font-mono"
          value={form.key}
          onValueChange={(next) => setForm({ ...form, key: next })}
          error={form.tried && wrong ? wrong : undefined}
        />
        <Input
          {...looks}
          size="small"
          label="Value"
          placeholder={sealed && form.was ? "Leave empty to keep it" : undefined}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="[&_input]:font-mono"
          value={form.value}
          onValueChange={(next) => setForm({ ...form, value: next })}
        />
      </div>
      {fields}
      <div className="flex justify-end gap-1.5">
        <Button {...looks} size="small" variant="quiet" onClick={close}>
          Cancel
        </Button>
        <Button {...looks} type="submit" size="small">
          Save
        </Button>
      </div>
    </form>
  );
  const shown = shows ? kept.filter(shows) : kept;
  return (
    <SettingCard
      {...props}
      title={title}
      name="Environment variables"
      said={said}
      end={
        !readOnly && (
          <>
            {tools}
            <Button {...looks} ref={add} size="small" variant="soft" disabled={form !== null} onClick={() => open()}>
              Add
            </Button>
          </>
        )
      }
    >
      {first?.(kept, setKept)}
      {form && form.was === null && <div className={cn(settingRow, "bg-(--btn-well) py-4")}>{editor}</div>}
      <ul ref={list} aria-label="Variables" className="m-0 list-none p-0">
        {shown.map((item) => {
          const hidden = !item.open && !seen.includes(item.key);
          if (form?.was === item.key)
            return (
              <li key={item.key} className={cn(settingRow, "bg-(--btn-well) py-4")}>
                {editor}
              </li>
            );
          return (
            <li key={item.key} className={cn(settingRow, "flex items-start gap-3 py-2.5")}>
              <div className="grid min-w-0 flex-1 gap-x-4 gap-y-1 py-1.5 sm:grid-cols-[2fr_3fr]">
                <div className="grid min-w-0 content-start gap-1">
                  <span id={`${id}-${item.key}`} className="font-mono text-[0.8125rem] font-medium break-all">
                    {item.key}
                  </span>
                  {note?.(item)}
                </div>
                <span
                  data-value=""
                  className={cn(
                    "min-w-0 font-mono text-[0.8125rem]",
                    hidden ? "truncate text-(--btn-muted)" : "break-all",
                  )}
                >
                  {hidden ? (
                    <>
                      <span aria-hidden>{"•".repeat(12)}</span>
                      <span className="sr-only">Hidden</span>
                    </>
                  ) : (
                    item.value || <span className="text-(--btn-muted)">Empty</span>
                  )}
                </span>
              </div>
              <div className="-me-2 flex shrink-0 items-center">
                {/* Holds the place of the eye, so the values stand in one line. */}
                {!sealed && item.open && kept.some(({ open: plain }) => !plain) && <span className="w-8" />}
                {!sealed && !item.open && (
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    aria-pressed={!hidden}
                    aria-label={`Show ${item.key}`}
                    icon={hidden ? <EyeIcon /> : <EyeOffIcon />}
                    onClick={() => setSeen(hidden ? [...seen, item.key] : seen.filter((one) => one !== item.key))}
                  />
                )}
                {(!sealed || item.open) && (
                  <CopyButton {...looks} value={item.value} label={`Copy ${item.key}`} className="max-sm:hidden" />
                )}
                {!readOnly && (
                  <>
                    <Button
                      {...looks}
                      size="small"
                      variant="quiet"
                      data-edit={item.key}
                      aria-label={`Change ${item.key}`}
                      icon={<EditIcon />}
                      onClick={() => open(item)}
                    />
                    <ConfirmPopover
                      {...looks}
                      danger
                      title={`Remove ${item.key}?`}
                      description="What reads it gets nothing the next time it starts."
                      confirmLabel="Remove"
                      onConfirm={() => {
                        setKept(kept.filter((one) => one !== item));
                        setSaid(`Removed ${item.key}`);
                      }}
                    >
                      <Button
                        {...looks}
                        size="small"
                        variant="quiet"
                        aria-label={`Remove ${item.key}`}
                        icon={<TrashIcon />}
                      />
                    </ConfirmPopover>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && !form && <Nothing>{kept.length ? "None here" : empty}</Nothing>}
    </SettingCard>
  );
}
