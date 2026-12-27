/* Keys pressed together are written the same everywhere: `Meta+Shift+K`. */

type Pressed = Pick<KeyboardEvent, "key" | "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">;

/** The keys that only change others, in the order they are shown. */
export function heldKeys(event: Pressed) {
  return [event.metaKey && "Meta", event.ctrlKey && "Ctrl", event.altKey && "Alt", event.shiftKey && "Shift"].filter(
    (key) => key !== false,
  );
}

/** What was pressed, or nothing while there are only keys that change others. */
export function readKeys(event: Pressed) {
  if (/^(Meta|Control|Alt|AltGraph|Shift|CapsLock|Dead|Unidentified)$/.test(event.key)) return null;
  // Alt and Shift change what a key types, so then the key itself counts.
  const own = /^(?:Key|Digit)(.)$/.exec(event.code ?? "")?.[1];
  const plain = /^[a-z0-9]$/i.test(event.key) ? event.key.toUpperCase() : undefined;
  const key =
    event.key === " "
      ? "Space"
      : event.key === "+"
        ? "Plus"
        : (plain ?? ((event.altKey || event.shiftKey) && own ? own : event.key));
  return [...heldKeys(event), key].join("+");
}

const signs: Record<string, string> = {
  Meta: "⌘",
  Ctrl: "⌃",
  Alt: "⌥",
  Shift: "⇧",
  Enter: "⏎",
  Backspace: "⌫",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Escape: "Esc",
  Plus: "+",
};
const spoken: Record<string, string> = {
  Meta: "Command",
  Ctrl: "Control",
  Alt: "Option",
  ArrowUp: "Up",
  ArrowDown: "Down",
  ArrowLeft: "Left",
  ArrowRight: "Right",
};

/** For the caps, with a space between them. A Mac has signs for the first four, and other computers have words. */
export const showKeys = (keys: string, mac: boolean) =>
  keys
    .split("+")
    .map((key) => (!mac && /^(Meta|Ctrl|Alt|Shift)$/.test(key) ? key : (signs[key] ?? key)))
    .join(" ");
/** For someone who hears it. */
export const sayKeys = (keys: string, mac: boolean) =>
  keys
    .split("+")
    .map((key) => (mac || key.startsWith("Arrow") ? (spoken[key] ?? key) : key))
    .join(" ");

const none = () => () => {};
/** For `useSyncExternalStore`: the server does not know, and takes it for a Mac. */
export const onMac = [none, () => /Mac|iPhone|iPad/.test(navigator.userAgent), () => true] as const;
