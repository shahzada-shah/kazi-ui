"use client";

import { onScreen } from "@/lib/on-screen";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { OneTimeCode } from "../one-time-code";
import { QrCode } from "../qr-code";
import { CopyButton } from "./copy-button";
import { SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { CheckIcon, DownloadIcon } from "./signs";

export type SecondStepBaseProps = SettingCardProps & {
  /** What the code to scan holds: the `otpauth://` address your server made. */
  address?: string;
  /** The same as letters, for people who cannot scan. */
  manualKey?: string;
  /** Runs with the six digits. Give back false, or fail, when they are wrong. */
  onVerify?: (code: string) => boolean | void | Promise<boolean | void>;
  /** The codes that work when the phone is lost. Each works once. */
  backupCodes?: readonly string[];
  /** The name of the file with those codes. */
  fileName?: string;
  /** Runs once people have kept the codes. */
  onDone?: () => void;
};

const NOTHING: readonly never[] = [];
const spaced = (key: string) => key.replace(/\s/g, "").replace(/(.{4})(?=.)/g, "$1 ");

export function SecondStepBase({
  title = "Two-factor sign-in",
  description = "A code from your phone, next to your password.",
  address = "",
  manualKey,
  onVerify,
  backupCodes = NOTHING,
  fileName = "backup-codes.txt",
  onDone,
  help,
  after,
  ...props
}: SecondStepBaseProps & {
  /** Stands under the steps. */
  after?: ReactNode;
  /** Stands under the code after it was wrong, with how many times. */
  help?: (times: number, again: () => void) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [step, setStep] = useState<"code" | "keep" | "done">("code");
  const [code, setCode] = useState("");
  const [times, setTimes] = useState(0);
  const [kept, setKept] = useState(false);
  const [open, setOpen] = useState(false);
  const { busy, ask } = useAsk();
  const next = useRef<HTMLDivElement>(null);
  const go = (to: typeof step) => {
    setStep(to);
    requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
  };
  const check = (digits: string) => {
    if (busy) return;
    const miss = () => {
      setTimes((now) => now + 1);
      setCode("");
    };
    void ask(async () => {
      try {
        if ((await onVerify?.(digits)) === false) miss();
        else go(backupCodes.length ? "keep" : "done");
      } catch {
        miss();
      }
    });
  };
  const text = backupCodes.join("\n");
  const save = () => {
    const link = document.createElement("a");
    link.href = `data:text/plain;charset=utf-8,${encodeURIComponent(`${text}\n`)}`;
    link.download = fileName;
    link.click();
  };
  return (
    <SettingCard
      {...props}
      title={title}
      description={description}
      name="Two-factor sign-in"
      said={busy ? "Checking the code" : ""}
    >
      {step === "code" && (
        <ol ref={onScreen} className="kazi-list m-0 grid list-none p-0">
          <li className={cn(settingRow, "flex flex-wrap items-start gap-x-6 gap-y-4 py-5")}>
            <div className="grid min-w-0 flex-1 basis-52 justify-items-start gap-2">
              <p className="font-medium">1. Scan this with an app for codes</p>
              <p className="leading-normal text-pretty text-(--btn-muted)">
                It is on your phone, or in your password manager.
              </p>
              {manualKey &&
                (open ? (
                  <div className="mt-1 grid w-full gap-1">
                    <span className="text-[0.8125rem] text-(--btn-muted)">Or type this key</span>
                    <span className="flex items-center gap-1">
                      <code className="font-mono text-[0.8125rem] leading-normal break-words select-all">
                        {spaced(manualKey)}
                      </code>
                      <CopyButton {...looks} value={manualKey.replace(/\s/g, "")} label="Copy the key" />
                    </span>
                  </div>
                ) : (
                  <Button {...looks} size="small" variant="quiet" className="-ms-3" onClick={() => setOpen(true)}>
                    I cannot scan it
                  </Button>
                ))}
            </div>
            <QrCode {...looks} size="small" value={address} label="A code to scan with your app" />
          </li>
          <li className={cn(settingRow, "grid gap-3 py-5")}>
            <p className="font-medium">2. Write the six digits it shows</p>
            <OneTimeCode
              {...looks}
              aria-label="The six digits"
              disabled={busy}
              value={code}
              onValueChange={setCode}
              onComplete={check}
              error={
                times > 0 && !code && !busy ? "That was not the right code. Try the one that shows now." : undefined
              }
            />
            {times > 0 &&
              help?.(times, () => {
                setTimes(0);
                setCode("");
              })}
          </li>
        </ol>
      )}
      {step === "keep" && (
        <div
          ref={next}
          tabIndex={-1}
          role="group"
          aria-label="Backup codes"
          className={cn(settingRow, "grid gap-4 py-5 outline-none")}
        >
          <div className="grid gap-1">
            <p className="font-medium">Keep these backup codes</p>
            <p className="leading-normal text-pretty text-(--btn-muted)">
              When you lose your phone, one of them lets you in. Each works once.
            </p>
          </div>
          <ul
            ref={onScreen}
            className="kazi-list m-0 grid list-none grid-cols-2 gap-x-6 gap-y-2 rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) px-4 py-3.5 font-mono text-[0.8125rem] tabular-nums sm:grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]"
          >
            {backupCodes.map((each) => (
              <li key={each}>{each}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <CopyButton {...looks} variant="soft" value={text}>
              Copy them
            </CopyButton>
            <Button {...looks} size="small" variant="soft" icon={<DownloadIcon />} onClick={save}>
              Download
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--btn-line) pt-4">
            <Checkbox {...looks} label="I have kept them" checked={kept} onCheckedChange={setKept} />
            <Button
              {...looks}
              size="small"
              disabled={!kept}
              onClick={() => {
                go("done");
                onDone?.();
              }}
            >
              Finish
            </Button>
          </div>
        </div>
      )}
      {step === "done" && (
        <div
          ref={next}
          tabIndex={-1}
          className={cn(settingRow, "grid justify-items-center gap-3 py-8 text-center outline-none")}
        >
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-(--btn-live-solid) text-(--btn-live-on)"
          >
            <CheckIcon size={16} />
          </span>
          <p role="status">It is on. You need your phone the next time you sign in.</p>
        </div>
      )}
      {after}
    </SettingCard>
  );
}
