import type { ReactNode } from "react";

export type ToastTone = "neutral" | "success" | "warning" | "danger";

export type ToastOptions = {
  /** Show it again under the same name, and it changes in place. */
  id?: string;
  /** A quieter line under the first. */
  detail?: ReactNode;
  /** What kind of news it is. Danger is read out at once. */
  tone?: ToastTone;
  /** Takes the place of the sign that comes with the tone. */
  icon?: ReactNode;
  /** One thing to do about it, such as undo. */
  action?: { label: string; onPress: () => void };
  /** Shows that something is going on. It then stays until it is changed or closed. */
  busy?: boolean;
  /** How many seconds it stays. 0 keeps it until someone closes it. */
  seconds?: number;
  /** Runs when it goes, however that happens. */
  onClose?: () => void;
};

export type Entry = ToastOptions & {
  id: string;
  title: ReactNode;
  leaving?: boolean;
  /** Goes up when it changes, so its time starts over. */
  version: number;
  /** Drawn in place of the icon, and told whether the time runs. */
  sign?: (running: boolean) => ReactNode;
};

/* Kept outside of React, so a message can be sent from anywhere. */
const NONE: readonly Entry[] = [];
let entries: readonly Entry[] = NONE;
let made = 0;
const listeners = new Set<() => void>();
const set = (next: readonly Entry[]) => {
  entries = next;
  for (const listener of listeners) listener();
};

export const store = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  read: () => entries,
  readOnServer: () => NONE,
  add(title: ReactNode, { id = `toast-${++made}`, ...options }: ToastOptions & Pick<Entry, "sign">) {
    const old = entries.find((entry) => entry.id === id && !entry.leaving);
    const entry: Entry = { ...options, id, title, version: (old?.version ?? 0) + 1 };
    set(
      old ? entries.map((each) => (each === old ? entry : each)) : [entry, ...entries.filter((each) => each.id !== id)],
    );
    return id;
  },
  close(id?: string) {
    const going = entries.filter((entry) => !entry.leaving && (id === undefined || entry.id === id));
    if (!going.length) return;
    set(entries.map((entry) => (going.includes(entry) ? { ...entry, leaving: true } : entry)));
    for (const entry of going) entry.onClose?.();
  },
  remove: (id: string) => set(entries.filter((entry) => !(entry.id === id && entry.leaving))),
};
