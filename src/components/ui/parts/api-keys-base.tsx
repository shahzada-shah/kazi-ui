"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Input } from "../input";
import { Timestamp } from "../timestamp";
import { useStill } from "./button-parts";
import { CopyButton } from "./copy-button";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";

export type ApiKey = {
  id: string;
  name: string;
  /** What people may see of it, such as `kz_live_…3f9a`. Never the whole key. */
  masked: string;
  /** Whether it still works. Left out, it does. */
  status?: "active" | "expired" | "revoked";
  created?: Date | string | number;
  lastUsed?: Date | string | number;
};

export type ApiKeysBaseProps<Key extends ApiKey = ApiKey> = SettingCardProps & {
  /** The keys there are. */
  keys?: readonly Key[];
  /** Makes a key with this name, and gives back the whole of it. It is shown once. */
  onCreate?: (name: string) => string | Promise<string>;
  /** Makes a new key in place of this one, and gives back the whole of it. */
  onRotate?: (id: string) => string | Promise<string>;
  /** Stops a key for good. */
  onRevoke?: (id: string) => void | Promise<unknown>;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];
const stands = {
  active: ["success", "Active"],
  expired: ["warning", "Expired"],
  revoked: ["neutral", "Revoked"],
} as const;

export function ApiKeysBase<Key extends ApiKey = ApiKey>({
  title = "API keys",
  keys = NOTHING,
  onCreate,
  onRotate,
  onRevoke,
  empty = "No keys yet",
  fields,
  note,
  ...props
}: ApiKeysBaseProps<Key> & {
  /** Stands under the name in the form. */
  fields?: ReactNode;
  /** Stands under the facts of a key. */
  note?: (key: Key) => ReactNode;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const { busy, failed, ask, clear } = useAsk();
  const [writing, setWriting] = useState(false);
  const [name, setName] = useState("");
  const [fresh, setFresh] = useState<{ name: string; secret: string } | null>(null);
  const [said, setSaid] = useState("");
  const add = useRef<HTMLButtonElement>(null);
  const once = useRef<HTMLDivElement>(null);
  const show = (called: string, secret: string) => {
    setFresh({ name: called, secret });
    setWriting(false);
    setName("");
    requestAnimationFrame(() => once.current?.focus());
  };
  const close = () => {
    setWriting(false);
    clear();
    add.current?.focus();
  };
  const create = (event: FormEvent) => {
    event.preventDefault();
    const called = name.trim();
    if (called && onCreate && !busy)
      void ask(
        () => onCreate(called),
        (secret) => show(called, secret),
      );
  };
  return (
    <SettingCard
      {...props}
      title={title}
      name="API keys"
      said={said}
      end={
        onCreate && (
          <Button
            {...looks}
            ref={add}
            size="small"
            variant={writing ? "soft" : "solid"}
            aria-expanded={writing}
            aria-controls={`${id}-new`}
            onClick={() => (writing ? close() : setWriting(true))}
          >
            {writing ? "Cancel" : "Create a key"}
          </Button>
        )
      }
    >
      <Reveal id={`${id}-new`} open={writing} still={still}>
        <form
          onSubmit={create}
          onKeyDown={(event) => event.key === "Escape" && close()}
          className={cn(settingRow, "grid gap-4 py-4")}
        >
          <Input
            {...looks}
            label="Name"
            placeholder="Where you will use it"
            autoComplete="off"
            value={name}
            onValueChange={setName}
            error={failed ? "That did not work. Try again." : undefined}
          />
          {fields}
          <div className="flex justify-end">
            <Button {...looks} type="submit" size="small" busy={busy} disabled={!name.trim()}>
              Create
            </Button>
          </div>
        </form>
      </Reveal>
      {fresh && (
        <div
          ref={once}
          tabIndex={-1}
          role="group"
          aria-label={`The key for ${fresh.name}`}
          className={cn(settingRow, "grid gap-3 bg-(--btn-soft) outline-none")}
        >
          <p className="leading-normal text-pretty">
            <b className="font-medium">Copy the key for {fresh.name} now.</b>{" "}
            <span className="text-(--btn-muted)">It is not shown again.</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 basis-56 rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) px-3 py-1.5 font-mono text-[0.8125rem] break-all select-all">
              {fresh.secret}
            </code>
            <CopyButton {...looks} variant="solid" value={fresh.secret}>
              Copy
            </CopyButton>
            <Button
              {...looks}
              size="small"
              variant="quiet"
              onClick={() => {
                setFresh(null);
                add.current?.focus();
              }}
            >
              Done
            </Button>
          </div>
        </div>
      )}
      <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
        {keys.map((key) => {
          const { status = "active" } = key;
          const [tone, word] = stands[status];
          const works = status === "active";
          return (
            <li key={key.id} className={cn(settingRow, "flex flex-wrap items-start justify-between gap-x-4 gap-y-2")}>
              <div className="grid min-w-0 flex-1 basis-56 gap-1">
                <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="font-medium">{key.name}</span>
                  <Badge
                    {...looks}
                    size="small"
                    variant="plain"
                    dot
                    tone={tone}
                    className={works ? undefined : "text-(--btn-muted)"}
                  >
                    {word}
                  </Badge>
                </p>
                <code
                  className={cn(
                    "truncate font-mono text-[0.8125rem]",
                    works ? "text-(--btn-text)" : "text-(--btn-muted) line-through",
                  )}
                >
                  {key.masked}
                </code>
                <p className="flex flex-wrap gap-x-4 gap-y-0.5 text-[0.8125rem] text-(--btn-muted)">
                  {key.created !== undefined && (
                    <span>
                      Created <Timestamp {...looks} value={key.created} detail="date" />
                    </span>
                  )}
                  <span>
                    {key.lastUsed === undefined ? (
                      "Never used"
                    ) : (
                      <>
                        Last used <Timestamp {...looks} value={key.lastUsed} detail="date" />
                      </>
                    )}
                  </span>
                </p>
                {note?.(key)}
              </div>
              {works && (onRotate || onRevoke) && (
                <div className="-me-2 flex items-center max-sm:-ms-3">
                  {onRotate && (
                    <ConfirmPopover
                      {...looks}
                      title={`Change the key for ${key.name}?`}
                      description="You get a new one. The old one stops working."
                      confirmLabel="Change it"
                      onConfirm={async () => show(key.name, await onRotate(key.id))}
                    >
                      <Button {...looks} size="small" variant="quiet" aria-label={`Rotate ${key.name}`}>
                        Rotate
                      </Button>
                    </ConfirmPopover>
                  )}
                  {onRevoke && (
                    <ConfirmPopover
                      {...looks}
                      danger
                      title={`Revoke ${key.name}?`}
                      description="Whatever uses it stops working at once. This cannot be undone."
                      confirmLabel="Revoke"
                      onConfirm={async () => {
                        await onRevoke(key.id);
                        setSaid(`Revoked ${key.name}`);
                      }}
                    >
                      <Button {...looks} size="small" variant="quiet" aria-label={`Revoke ${key.name}`}>
                        Revoke
                      </Button>
                    </ConfirmPopover>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {keys.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
